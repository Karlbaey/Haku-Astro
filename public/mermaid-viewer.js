const MIN_SCALE = 0.4;
const MAX_SCALE = 2.5;
const WHEEL_ZOOM_STEP = 0.0015;
const MOBILE_BREAKPOINT = 767;
const COPY_SUCCESS_TEXT = "已复制";
const COPY_ERROR_TEXT = "复制失败";
const COPY_IDLE_TEXT = "复制源码";
const COPY_FEEDBACK_MS = 1200;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getAspectRatio(width, height) {
  return width / Math.max(height, 1);
}

function isGanttDiagram(svg) {
  return svg?.getAttribute("aria-roledescription") === "gantt";
}

function getViewportPadding(viewportWidth) {
  return viewportWidth <= MOBILE_BREAKPOINT ? 16 : 24;
}

function parseSvgLength(value) {
  if (typeof value !== "string") {
    return Number(value) || 0;
  }

  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getSvgBBox(element) {
  if (!element || typeof element.getBBox !== "function") {
    return null;
  }

  try {
    const bbox = element.getBBox();
    if (!bbox || bbox.width <= 0 || bbox.height <= 0) {
      return null;
    }

    return bbox;
  } catch {
    return null;
  }
}

function getUnionBBox(elements) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const element of elements) {
    const bbox = getSvgBBox(element);
    if (!bbox) {
      continue;
    }

    minX = Math.min(minX, bbox.x);
    minY = Math.min(minY, bbox.y);
    maxX = Math.max(maxX, bbox.x + bbox.width);
    maxY = Math.max(maxY, bbox.y + bbox.height);
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY) || !Number.isFinite(maxX) || !Number.isFinite(maxY)) {
    return null;
  }

  return {
    x: minX,
    y: minY,
    width: Math.max(maxX - minX, 1),
    height: Math.max(maxY - minY, 1),
  };
}

function escapeSelectorId(value) {
  if (globalThis.CSS?.escape) {
    return globalThis.CSS.escape(value);
  }

  return value.replace(/[^a-zA-Z0-9_-]/g, "\\$&");
}

function updateTaskTextClasses(text, nextPlacement, textWidth) {
  const tokens = (text.getAttribute("class") || "")
    .split(/\s+/)
    .filter(Boolean)
    .filter((token) => !/^taskText(?:Outside(?:Left|Right|\d+)?|\d+)?$/.test(token))
    .filter((token) => !/^width-/.test(token));
  const sectionMatch = (text.getAttribute("class") || "").match(/taskText(?:Outside)?(\d+)/);
  const sectionSuffix = sectionMatch?.[1] ?? "0";

  if (nextPlacement === "inside") {
    tokens.push("taskText", `taskText${sectionSuffix}`);
  } else {
    tokens.push(
      `taskTextOutside${nextPlacement === "left" ? "Left" : "Right"}`,
      `taskTextOutside${sectionSuffix}`,
    );
  }

  tokens.push(`width-${Math.round(textWidth)}`);
  text.setAttribute("class", tokens.join(" "));
}

function getRectMetrics(rect) {
  const bbox = getSvgBBox(rect);
  if (bbox) {
    return bbox;
  }

  return {
    x: parseSvgLength(rect.getAttribute("x")),
    y: parseSvgLength(rect.getAttribute("y")),
    width: parseSvgLength(rect.getAttribute("width")),
    height: parseSvgLength(rect.getAttribute("height")),
  };
}

function adjustGanttTextLayout(svg) {
  if (!isGanttDiagram(svg)) {
    return;
  }

  const viewBoxWidth = svg.viewBox?.baseVal?.width || parseSvgLength(svg.getAttribute("width")) || 0;
  const edgePadding = 24;

  svg.querySelectorAll('text[id$="-text"]').forEach((text) => {
    const textId = text.getAttribute("id");
    if (!textId) {
      return;
    }

    const rect = svg.querySelector(`#${escapeSelectorId(textId.replace(/-text$/, ""))}`);
    if (!rect) {
      return;
    }

    const rectBox = getRectMetrics(rect);
    if (rectBox.width <= 0) {
      return;
    }

    const textBox = getSvgBBox(text);
    const textWidth = Math.max(textBox?.width || 0, 1);
    const fitsInside = textWidth <= rectBox.width;

    if (fitsInside) {
      text.setAttribute("x", String(rectBox.x + rectBox.width / 2));
      updateTaskTextClasses(text, "inside", textWidth);
      return;
    }

    const canFitRight = rectBox.x + rectBox.width + 5 + textWidth <= viewBoxWidth - edgePadding;
    if (canFitRight) {
      text.setAttribute("x", String(rectBox.x + rectBox.width + 5));
      updateTaskTextClasses(text, "right", textWidth);
      return;
    }

    text.setAttribute("x", String(rectBox.x - 5));
    updateTaskTextClasses(text, "left", textWidth);
  });
}

function normalizeSvg(svg) {
  const candidates = [svg, ...svg.querySelectorAll("*")];
  const bbox = getUnionBBox(candidates);

  if (!bbox) {
    return;
  }

  const padding = 24;
  const viewBoxX = Math.floor(bbox.x - padding);
  const viewBoxY = Math.floor(bbox.y - padding);
  const viewBoxWidth = Math.ceil(bbox.width + padding * 2);
  const viewBoxHeight = Math.ceil(bbox.height + padding * 2);

  svg.setAttribute("viewBox", `${viewBoxX} ${viewBoxY} ${viewBoxWidth} ${viewBoxHeight}`);
  svg.setAttribute("width", `${viewBoxWidth}`);
  svg.setAttribute("height", `${viewBoxHeight}`);
  svg.style.maxWidth = "none";
  svg.style.width = `${viewBoxWidth}px`;
  svg.style.height = `${viewBoxHeight}px`;
}

function measureDiagram(svg, stage) {
  const viewBox = svg.viewBox?.baseVal;
  if (viewBox && viewBox.width > 0 && viewBox.height > 0) {
    return { width: viewBox.width, height: viewBox.height };
  }

  const widthAttr = parseSvgLength(svg.getAttribute("width"));
  const heightAttr = parseSvgLength(svg.getAttribute("height"));
  if (widthAttr > 0 && heightAttr > 0) {
    return { width: widthAttr, height: heightAttr };
  }

  const svgRect = svg.getBoundingClientRect();
  if (svgRect.width > 0 && svgRect.height > 0) {
    return { width: svgRect.width, height: svgRect.height };
  }

  const stageRect = stage.getBoundingClientRect();
  return {
    width: Math.max(stageRect.width, 1),
    height: Math.max(stageRect.height, 1),
  };
}

function getBounds(viewportSize, contentSize, padding) {
  const available = Math.max(viewportSize - padding * 2, 1);

  if (contentSize <= available) {
    const centered = padding + (available - contentSize) / 2;
    return { min: centered, max: centered };
  }

  return {
    min: viewportSize - padding - contentSize,
    max: padding,
  };
}

function syncView(stage, svg, state) {
  stage.style.transform = `translate(${state.x}px, ${state.y}px)`;
  svg.style.width = `${state.diagramWidth * state.scale}px`;
  svg.style.height = `${state.diagramHeight * state.scale}px`;
}

function clampState(state) {
  const scaledWidth = state.diagramWidth * state.scale;
  const scaledHeight = state.diagramHeight * state.scale;
  const xBounds = getBounds(state.viewportWidth, scaledWidth, state.padding);
  const yBounds = getBounds(state.viewportHeight, scaledHeight, state.padding);

  state.x = clamp(state.x, xBounds.min, xBounds.max);
  state.y = clamp(state.y, yBounds.min, yBounds.max);
}

function setScale(state, nextScale, anchorX, anchorY) {
  const scale = clamp(nextScale, state.minScale ?? MIN_SCALE, MAX_SCALE);
  const ratio = scale / state.scale;

  state.x = anchorX - (anchorX - state.x) * ratio;
  state.y = anchorY - (anchorY - state.y) * ratio;
  state.scale = scale;

  clampState(state);
}

function getInitialState(viewport, svg, stage) {
  const { width: diagramWidth, height: diagramHeight } = measureDiagram(svg, stage);
  const viewportWidth = Math.max(viewport.clientWidth, 1);
  const viewportHeight = Math.max(viewport.clientHeight, 1);
  const padding = getViewportPadding(viewportWidth);
  const availableWidth = Math.max(viewportWidth - padding * 2, 1);
  const availableHeight = Math.max(viewportHeight - padding * 2, 1);
  const shouldFitGanttToViewport = isGanttDiagram(svg);
  const diagramAspectRatio = getAspectRatio(diagramWidth, diagramHeight);
  const viewportAspectRatio = getAspectRatio(availableWidth, availableHeight);
  const isExtremelyWideDiagram = diagramAspectRatio > viewportAspectRatio * 2;
  const fitScale = shouldFitGanttToViewport
    ? Math.min(availableWidth / diagramWidth, availableHeight / diagramHeight, 1)
    : isExtremelyWideDiagram
      ? Math.min(availableHeight / diagramHeight, 1)
      : Math.min(availableWidth / diagramWidth, availableHeight / diagramHeight, 1);
  const minScale = Math.min(MIN_SCALE, fitScale);
  const scale = clamp(fitScale, minScale, 1);
  const scaledWidth = diagramWidth * scale;
  const scaledHeight = diagramHeight * scale;
  const xBounds = getBounds(viewportWidth, scaledWidth, padding);
  const yBounds = getBounds(viewportHeight, scaledHeight, padding);

  return {
    x: xBounds.max,
    y: yBounds.max,
    scale,
    padding,
    viewportWidth,
    viewportHeight,
    diagramWidth,
    diagramHeight,
    minScale,
    initialX: xBounds.max,
    initialY: yBounds.max,
    initialScale: scale,
  };
}

function mountMermaid(root) {
  if (root.dataset.mermaidMounted === "true") {
    return;
  }

  root.dataset.mermaidMounted = "true";

  const viewport = root.querySelector("[data-mermaid-viewport]");
  const stage = root.querySelector("[data-mermaid-stage]");
  const copy = root.querySelector("[data-mermaid-copy]");
  const reset = root.querySelector("[data-mermaid-reset]");
  const source = root.querySelector("[data-mermaid-source]");
  const svg = stage?.querySelector("svg");

  if (!viewport || !stage || !reset || !svg) {
    return;
  }

  adjustGanttTextLayout(svg);
  normalizeSvg(svg);
  const state = getInitialState(viewport, svg, stage);
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let copyFeedbackTimer = null;

  function recalculateInitialView() {
    const nextState = getInitialState(viewport, svg, stage);
    Object.assign(state, nextState);
    syncView(stage, svg, state);
  }

  function resetView() {
    state.x = state.initialX;
    state.y = state.initialY;
    state.scale = state.initialScale;
    clampState(state);
    syncView(stage, svg, state);
  }

  function setCopyButtonLabel(label) {
    if (!copy) {
      return;
    }

    copy.textContent = label;
  }

  function scheduleCopyButtonReset() {
    if (!copy) {
      return;
    }

    if (copyFeedbackTimer) {
      clearTimeout(copyFeedbackTimer);
    }

    copyFeedbackTimer = setTimeout(() => {
      setCopyButtonLabel(COPY_IDLE_TEXT);
      copyFeedbackTimer = null;
    }, COPY_FEEDBACK_MS);
  }

  async function handleCopySource() {
    if (!copy || !source) {
      return;
    }

    try {
      await globalThis.navigator?.clipboard?.writeText(source.textContent || "");
      setCopyButtonLabel(COPY_SUCCESS_TEXT);
    } catch {
      setCopyButtonLabel(COPY_ERROR_TEXT);
    }

    scheduleCopyButtonReset();
  }

  function handlePointerDown(event) {
    dragging = true;
    startX = event.clientX - state.x;
    startY = event.clientY - state.y;
    viewport.classList.remove("cursor-grab");
    viewport.classList.add("cursor-grabbing");
    viewport.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!dragging) {
      return;
    }

    state.x = event.clientX - startX;
    state.y = event.clientY - startY;
    clampState(state);
    syncView(stage, svg, state);
  }

  function finishDragging(event) {
    if (!dragging) {
      return;
    }

    dragging = false;
    viewport.classList.remove("cursor-grabbing");
    viewport.classList.add("cursor-grab");
    viewport.releasePointerCapture?.(event.pointerId);
  }

  function handleWheel(event) {
    event.preventDefault();
    const anchorX = event.clientX ? event.clientX - viewport.getBoundingClientRect().left : state.viewportWidth / 2;
    const anchorY = event.clientY ? event.clientY - viewport.getBoundingClientRect().top : state.viewportHeight / 2;

    setScale(state, state.scale - event.deltaY * WHEEL_ZOOM_STEP, anchorX, anchorY);
    syncView(stage, svg, state);
  }

  viewport.addEventListener("pointerdown", handlePointerDown);
  viewport.addEventListener("pointermove", handlePointerMove);
  viewport.addEventListener("pointerup", finishDragging);
  viewport.addEventListener("pointercancel", finishDragging);
  viewport.addEventListener("pointerleave", finishDragging);
  viewport.addEventListener("wheel", handleWheel, { passive: false });

  reset.addEventListener("click", resetView);
  copy?.addEventListener("click", () => {
    void handleCopySource();
  });

  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(() => {
      recalculateInitialView();
    });
    observer.observe(viewport);
  } else if (typeof window !== "undefined") {
    window.addEventListener("resize", recalculateInitialView);
  }

  syncView(stage, svg, state);
}

function mountAllMermaid() {
  if (typeof document === "undefined") {
    return;
  }

  document.querySelectorAll("[data-mermaid-root]").forEach((root) => {
    mountMermaid(root);
  });
}

if (typeof document !== "undefined") {
  mountAllMermaid();
  document.addEventListener("astro:after-swap", mountAllMermaid);
}

export { mountMermaid, mountAllMermaid };
