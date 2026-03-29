import { visit } from "unist-util-visit";

const admonitionTypes = {
  note: "NOTE",
  tip: "TIP",
  important: "IMPORTANT",
  warning: "WARNING",
  caution: "CAUTION",
};

function getLabelText(node) {
  return (
    node?.children
      ?.map((child) => (child.type === "text" ? child.value : ""))
      .join("")
      .trim() || ""
  );
}

function createAdmonition(node, type, title) {
  const titleSpan = `<span class="admonition-title">${title}</span>`;

  node.data ??= {};
  node.data.hName = "blockquote";
  node.data.hProperties = {
    className: ["admonition", `admonition-${type}`],
    "data-admonition": type,
  };

  node.children.unshift({
    type: "html",
    value: titleSpan,
  });
}

function createFoldSection(node, title) {
  const summary = `<summary>${title}</summary>`;

  node.data ??= {};
  node.data.hName = "details";

  node.children.unshift({
    type: "html",
    value: summary,
  });
}

export function remarkContainerDirectives() {
  const githubAdmonitionRegex = new RegExp(
    `^\\s*\\[!(${Object.values(admonitionTypes).join("|")})\\]\\s*`,
    "i",
  );

  return (tree) => {
    visit(tree, "containerDirective", (node) => {
      const type = node.name;
      const labelNode = node.children?.[0];

      if (admonitionTypes[type]) {
        let title = admonitionTypes[type];

        if (labelNode?.data?.directiveLabel) {
          const customTitle = getLabelText(labelNode);
          if (customTitle) {
            title = customTitle;
          }
          node.children.shift();
        }

        createAdmonition(node, type, title);
        return;
      }

      if (type === "fold") {
        const title = getLabelText(labelNode);
        if (!labelNode?.data?.directiveLabel || !title) {
          console.warn(
            ":::fold syntax requires [title] brackets with non-empty content",
          );
          return;
        }

        node.children.shift();
        createFoldSection(node, title);
        return;
      }
    });

    visit(tree, "blockquote", (node) => {
      const firstTextNode = node.children?.[0]?.children?.[0];
      if (firstTextNode?.type !== "text") {
        return;
      }

      const match = firstTextNode.value.match(githubAdmonitionRegex);
      if (!match) {
        return;
      }

      const type = match[1].toLowerCase();
      const title = admonitionTypes[type];
      if (!title) {
        return;
      }

      firstTextNode.value = firstTextNode.value.substring(match[0].length);
      createAdmonition(node, type, title);
    });
  };
}
