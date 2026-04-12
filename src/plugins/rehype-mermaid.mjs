import { visit } from "unist-util-visit";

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

function getNodeLanguage(node, code) {
  return (
    node.properties?.dataLanguage ||
    node.properties?.["data-language"] ||
    code?.properties?.dataLanguage ||
    code?.properties?.["data-language"]
  );
}

function isMermaidCodeBlock(node, code) {
  const language = getNodeLanguage(node, code);

  return (
    language === "mermaid" ||
    (code?.tagName === "code" &&
      Array.isArray(code.properties?.className) &&
      code.properties.className.includes("language-mermaid"))
  );
}

export function rehypeMermaid() {
  return function transformer(tree) {
    visit(tree, "element", (node, nodeIndex, parent) => {
      if (!parent || typeof nodeIndex !== "number" || node.tagName !== "pre") {
        return;
      }

      const code = node.children?.find((child) => child.tagName === "code");
      if (!isMermaidCodeBlock(node, code)) {
        return;
      }

      const source = escapeHtml(getNodeText(code || node).trim());

      parent.children[nodeIndex] = createHtmlNode(`
        <figure data-mermaid-root>
          <div data-mermaid-stage></div>
          <pre hidden data-mermaid-source>${source}</pre>
        </figure>
      `);
    });
  };
}
