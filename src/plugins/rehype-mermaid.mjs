import { JSDOM } from "jsdom";
import { visit } from "unist-util-visit";

let mermaidReady = false;

function setGlobalValue(name, value) {
  Object.defineProperty(globalThis, name, {
    configurable: true,
    writable: true,
    value,
  });
}

function setupDom() {
  const { window } = new JSDOM("<!doctype html><html><body></body></html>");
  const svgPrototype = window.SVGElement?.prototype;
  const graphicsPrototype = window.SVGGraphicsElement?.prototype;
  const htmlPrototype = window.HTMLElement?.prototype;
  const textPadding = 20;
  const getTextAnchor = (element) => {
    const ownAnchor = element.getAttribute?.("text-anchor");
    if (ownAnchor) {
      return ownAnchor;
    }

    return (
      element.parentElement
        ?.closest?.("[text-anchor]")
        ?.getAttribute?.("text-anchor") || ""
    );
  };
  const estimateTextSize = (value) => {
    const text = value?.trim?.() || "";
    let width = 0;

    for (const char of text) {
      if (/[\u3400-\u9fff]/u.test(char)) {
        width += 15;
      } else if (/[A-Z]/.test(char)) {
        width += 10;
      } else if (/\s/.test(char)) {
        width += 5;
      } else {
        width += 8.5;
      }
    }

    return {
      width: Math.max(28, Math.ceil(width + textPadding)),
      height: text ? 22 : 0,
    };
  };
  const parseTranslate = (value) => {
    const match = value?.match?.(
      /translate\(\s*(-?\d*\.?\d+)(?:[ ,]+(-?\d*\.?\d+))?\s*\)/,
    );

    if (!match) {
      return { x: 0, y: 0 };
    }

    return {
      x: Number.parseFloat(match[1]) || 0,
      y: Number.parseFloat(match[2] ?? "0") || 0,
    };
  };
  const offsetBox = (box, x = 0, y = 0) => ({
    x: box.x + x,
    y: box.y + y,
    width: box.width,
    height: box.height,
  });
  const mergeBoxes = (boxes) => {
    const validBoxes = boxes.filter(
      (box) =>
        box &&
        Number.isFinite(box.x) &&
        Number.isFinite(box.y) &&
        Number.isFinite(box.width) &&
        Number.isFinite(box.height),
    );

    if (validBoxes.length === 0) {
      return null;
    }

    const left = Math.min(...validBoxes.map((box) => box.x));
    const top = Math.min(...validBoxes.map((box) => box.y));
    const right = Math.max(...validBoxes.map((box) => box.x + box.width));
    const bottom = Math.max(...validBoxes.map((box) => box.y + box.height));

    return {
      x: left,
      y: top,
      width: Math.max(right - left, 0),
      height: Math.max(bottom - top, 0),
    };
  };
  const ensureSvgMeasure = (prototype) => {
    if (!prototype) {
      return;
    }

    if (typeof prototype.getBBox !== "function") {
      prototype.getBBox = function getBBox() {
        const widthAttr = Number(this.getAttribute?.("width"));
        const heightAttr = Number(this.getAttribute?.("height"));
        const xAttr = Number(this.getAttribute?.("x"));
        const yAttr = Number(this.getAttribute?.("y"));
        const tagName = this.tagName?.toLowerCase?.() || "";
        const text = this.textContent?.trim() || "";

        if (tagName === "text" || tagName === "tspan") {
          const size = estimateTextSize(text);
          const textAnchor = getTextAnchor(this);
          const x =
            textAnchor === "middle"
              ? -size.width / 2
              : textAnchor === "end"
                ? -size.width
                : 0;

          return {
            x: Number.isFinite(xAttr) ? xAttr + x : x,
            y: 0,
            width: size.width,
            height: Math.max(24, size.height),
          };
        }

        if (tagName === "foreignobject") {
          const size = estimateTextSize(text);
          return {
            x: Number.isFinite(xAttr) ? xAttr : 0,
            y: Number.isFinite(yAttr) ? yAttr : 0,
            width:
              Number.isFinite(widthAttr) && widthAttr > 0
                ? widthAttr
                : size.width,
            height:
              Number.isFinite(heightAttr) && heightAttr > 0
                ? heightAttr
                : Math.max(24, size.height),
          };
        }

        if (this.children?.length) {
          const childBoxes = [...this.children]
            .map((child) => {
              if (typeof child.getBBox !== "function") {
                return null;
              }

              const childBox = child.getBBox();
              const { x, y } = parseTranslate(
                child.getAttribute?.("transform") || "",
              );

              return offsetBox(childBox, x, y);
            })
            .filter(Boolean);
          const merged = mergeBoxes(childBoxes);

          if (merged) {
            return merged;
          }
        }

        return {
          x: Number.isFinite(xAttr) ? xAttr : 0,
          y: Number.isFinite(yAttr) ? yAttr : 0,
          width: Number.isFinite(widthAttr) && widthAttr > 0 ? widthAttr : 120,
          height:
            Number.isFinite(heightAttr) && heightAttr > 0 ? heightAttr : 40,
        };
      };
    }

    if (typeof prototype.getComputedTextLength !== "function") {
      prototype.getComputedTextLength = function getComputedTextLength() {
        return estimateTextSize(this.textContent?.trim() || "").width;
      };
    }
  };

  ensureSvgMeasure(svgPrototype);
  ensureSvgMeasure(graphicsPrototype);

  if (htmlPrototype) {
    htmlPrototype.getBoundingClientRect = function getBoundingClientRect() {
      const widthAttr = Number.parseFloat(this.getAttribute?.("width") || "0");
      const heightAttr = Number.parseFloat(
        this.getAttribute?.("height") || "0",
      );
      const size = estimateTextSize(this.textContent);
      const width = widthAttr || size.width;
      const height = heightAttr || Math.max(24, size.height);

      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: width,
        bottom: height,
        width,
        height,
        toJSON() {
          return this;
        },
      };
    };

    Object.defineProperty(htmlPrototype, "offsetWidth", {
      configurable: true,
      get() {
        return this.getBoundingClientRect().width;
      },
    });

    Object.defineProperty(htmlPrototype, "offsetHeight", {
      configurable: true,
      get() {
        return this.getBoundingClientRect().height;
      },
    });

    Object.defineProperty(htmlPrototype, "scrollWidth", {
      configurable: true,
      get() {
        return this.getBoundingClientRect().width;
      },
    });

    Object.defineProperty(htmlPrototype, "scrollHeight", {
      configurable: true,
      get() {
        return this.getBoundingClientRect().height;
      },
    });
  }

  setGlobalValue("window", window);
  setGlobalValue("document", window.document);
  setGlobalValue("navigator", window.navigator);
  setGlobalValue("HTMLElement", window.HTMLElement);
  setGlobalValue("Element", window.Element);
  setGlobalValue("Node", window.Node);
  setGlobalValue("SVGElement", window.SVGElement);
  setGlobalValue("DOMParser", window.DOMParser);
  setGlobalValue("XMLSerializer", window.XMLSerializer);
  setGlobalValue("getComputedStyle", window.getComputedStyle.bind(window));
  setGlobalValue("requestAnimationFrame", (callback) =>
    setTimeout(callback, 16),
  );
  setGlobalValue("cancelAnimationFrame", (handle) => clearTimeout(handle));
}

setupDom();

const { default: mermaidInstance } = await import("mermaid");

function ensureMermaid() {
  if (mermaidReady) {
    return mermaidInstance;
  }

  mermaidInstance.initialize({
    startOnLoad: false,
    securityLevel: "loose",
    flowchart: {
      htmlLabels: false,
      useMaxWidth: false,
    },
  });

  mermaidReady = true;
  return mermaidInstance;
}

function createHtmlNode(value) {
  return { type: "raw", value };
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getNodeText(node) {
  if (!node) {
    return "";
  }

  if (node.type === "text") {
    return node.value || "";
  }

  if (!Array.isArray(node.children)) {
    return "";
  }

  return node.children.map((child) => getNodeText(child)).join("");
}

function patchSvgLabelWrapping(svg) {
  const dom = new JSDOM(svg, { contentType: "image/svg+xml" });
  const document = dom.window.document;

  document.querySelectorAll("foreignObject div").forEach((labelDiv) => {
    labelDiv.setAttribute(
      "style",
      [
        "display: flex",
        "align-items: center",
        "justify-content: center",
        "width: 100%",
        "height: 100%",
        "text-wrap: nowrap",
        "overflow-wrap: normal",
        "word-break: normal",
        "white-space: nowrap",
        "line-height: 1.5",
        "max-width: 100%",
        "text-align: center",
      ].join("; "),
    );
  });

  document.querySelectorAll("foreignObject span").forEach((labelSpan) => {
    labelSpan.setAttribute(
      "style",
      [
        "white-space: inherit",
        "text-wrap: inherit",
        "overflow-wrap: inherit",
        "word-break: inherit",
      ].join("; "),
    );
  });

  document.querySelectorAll("foreignObject p").forEach((labelParagraph) => {
    labelParagraph.setAttribute(
      "style",
      [
        "margin: 0",
        "white-space: inherit",
        "text-wrap: inherit",
        "overflow-wrap: inherit",
        "word-break: inherit",
      ].join("; "),
    );
  });

  return document.documentElement.outerHTML;
}

function scaleNumericAttribute(element, attribute, scale) {
  const raw = element.getAttribute(attribute);

  if (!raw) {
    return;
  }

  const value = Number.parseFloat(raw);

  if (!Number.isFinite(value)) {
    return;
  }

  element.setAttribute(attribute, String(value * scale));
}

function compressGanttSvgWidth(svg) {
  const dom = new JSDOM(svg, { contentType: "image/svg+xml" });
  const document = dom.window.document;
  const root = document.documentElement;

  if (root.getAttribute("aria-roledescription") !== "gantt") {
    return svg;
  }

  const taskRects = [...document.querySelectorAll("rect.task")];
  const taskWidths = taskRects
    .map((rect) => Number.parseFloat(rect.getAttribute("width") || "0"))
    .filter((width) => Number.isFinite(width) && width > 0);
  const minTaskWidth = Math.min(...taskWidths);

  if (!Number.isFinite(minTaskWidth) || minTaskWidth < 2000) {
    return svg;
  }

  const targetMinTaskWidth = 96;
  const scale = targetMinTaskWidth / minTaskWidth;
  const viewBox = (root.getAttribute("viewBox") || "").split(/\s+/).map(Number);

  root.querySelectorAll("rect").forEach((element) => {
    scaleNumericAttribute(element, "x", scale);
    scaleNumericAttribute(element, "width", scale);
  });

  root.querySelectorAll("line").forEach((element) => {
    scaleNumericAttribute(element, "x1", scale);
    scaleNumericAttribute(element, "x2", scale);
  });

  root.querySelectorAll("text").forEach((element) => {
    scaleNumericAttribute(element, "x", scale);
  });

  root.querySelectorAll("tspan").forEach((element) => {
    scaleNumericAttribute(element, "x", scale);
  });

  if (viewBox.length === 4 && viewBox.every((value) => Number.isFinite(value))) {
    root.setAttribute(
      "viewBox",
      `${viewBox[0]} ${viewBox[1]} ${viewBox[2] * scale} ${viewBox[3]}`,
    );
  }

  return root.outerHTML;
}

export function rehypeMermaid() {
  return async function transformer(tree) {
    let index = 0;
    const targets = [];

    visit(tree, "element", (node, nodeIndex, parent) => {
      if (!parent || typeof nodeIndex !== "number") {
        return;
      }

      if (node.tagName !== "pre") {
        return;
      }

      const code = node.children?.find((child) => child.tagName === "code");
      const language = node.properties?.dataLanguage;
      const isMermaid =
        language === "mermaid" ||
        (code?.tagName === "code" &&
          Array.isArray(code.properties?.className) &&
          code.properties.className.includes("language-mermaid"));

      if (!isMermaid) {
        return;
      }

      targets.push({
        nodeIndex,
        parent,
        source: getNodeText(code || node).trim(),
      });
    });

    if (targets.length === 0) {
      return;
    }

    const mermaid = ensureMermaid();

    const jobs = targets.map(({ nodeIndex, parent, source }) => {
      const diagramId = `mermaid-diagram-${index++}`;

      return mermaid
        .render(diagramId, source)
        .then(({ svg }) => {
          const normalizedSvg = compressGanttSvgWidth(patchSvgLabelWrapping(svg));
          const escapedSource = escapeHtml(source);

          parent.children[nodeIndex] = createHtmlNode(`
            <figure class="my-6 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-sm dark:border-stone-700 dark:bg-stone-100" data-mermaid-root>
              <div class="flex items-center justify-between gap-3 border-b border-stone-200 bg-stone-100/80 px-3 py-2 md:px-4 dark:border-stone-700 dark:bg-stone-100/80">
                <p class="m-0 text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-500">Diagram</p>
                <div class="flex items-center gap-2">
                  <button type="button" class="rounded-md border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs leading-5 text-stone-600 transition-colors duration-150 ease-in hover:border-stone-400 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-400 dark:border-stone-300 dark:bg-stone-50 dark:text-stone-600 dark:hover:border-stone-400 dark:hover:text-stone-900 dark:focus-visible:outline-stone-400" data-mermaid-copy>复制源码</button>
                  <button type="button" class="rounded-md border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs leading-5 text-stone-600 transition-colors duration-150 ease-in hover:border-stone-400 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-400 dark:border-stone-300 dark:bg-stone-50 dark:text-stone-600 dark:hover:border-stone-400 dark:hover:text-stone-900 dark:focus-visible:outline-stone-400" data-mermaid-reset>重置</button>
                </div>
              </div>
              <div class="relative min-h-64 overflow-hidden bg-stone-200 [touch-action:none] [cursor:grab] select-none md:min-h-[clamp(18rem,52vw,30rem)] dark:bg-stone-200" data-mermaid-viewport>
                <div class="absolute left-0 top-0 origin-top-left select-none [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-none [&_svg]:select-none [&_svg]:[shape-rendering:geometricPrecision] [&_svg]:[text-rendering:geometricPrecision] [&_svg]:[-webkit-user-select:none] [&_svg_*]:select-none [&_svg_*]:[-webkit-user-select:none]" data-mermaid-stage>${normalizedSvg}</div>
              </div>
              <pre hidden data-mermaid-source>${escapedSource}</pre>
            </figure>
          `);
        })
        .catch((error) => {
          const message = escapeHtml(
            error instanceof Error ? error.message : "未知渲染错误",
          );
          const escapedSource = escapeHtml(source);

          parent.children[nodeIndex] = createHtmlNode(`
            <figure class="my-6 overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 pb-3 shadow-sm dark:border-stone-800 dark:bg-stone-950">
              <div class="px-[0.9rem] pb-[0.15rem] pt-[0.85rem]">
                <p class="m-0 font-bold text-[var(--heading)]">Mermaid 图表渲染失败</p>
                <p class="mt-[0.35rem] whitespace-pre-wrap text-[0.94rem] text-[var(--muted)]">${message}</p>
              </div>
              <details>
                <summary>查看 Mermaid 源码</summary>
                <pre><code class="language-mermaid">${escapedSource}</code></pre>
              </details>
            </figure>
          `);
        });
    });

    await Promise.all(jobs);
  };
}
