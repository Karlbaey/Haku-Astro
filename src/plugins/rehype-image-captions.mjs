function getCaptionText(node) {
  const alt = node?.properties?.alt;

  if (typeof alt !== "string") {
    return "";
  }

  return alt.trim();
}

function createFigureFromImage(imageNode) {
  const caption = getCaptionText(imageNode);
  const figure = {
    type: "element",
    tagName: "figure",
    properties: {
      className: ["md-image-figure"],
    },
    children: [imageNode],
  };

  if (!caption || caption.startsWith("_")) {
    return figure;
  }

  figure.children.push({
    type: "element",
    tagName: "figcaption",
    properties: {},
    children: [{ type: "text", value: caption }],
  });

  return figure;
}

function transformStandaloneImages(node) {
  if (!node || !Array.isArray(node.children)) {
    return;
  }

  node.children = node.children.map((child) => {
    transformStandaloneImages(child);

    if (
      child?.type === "element" &&
      child.tagName === "p" &&
      child.children?.length === 1 &&
      child.children[0]?.type === "element" &&
      child.children[0].tagName === "img"
    ) {
      return createFigureFromImage(child.children[0]);
    }

    return child;
  });
}

export function rehypeImageCaptions() {
  return (tree) => {
    transformStandaloneImages(tree);
  };
}
