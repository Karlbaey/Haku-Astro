import {
  highlightText,
  inferSearchHitType,
  normalizeExcerpt,
  type SearchHitType,
} from "../../lib/search";

interface PagefindSearchResultHandle {
  data(): Promise<PagefindSearchEntry>;
}

interface PagefindSearchResponse {
  results: PagefindSearchResultHandle[];
}

interface PagefindSearchEntry {
  excerpt?: string;
  meta?: Record<string, unknown>;
  url: string;
}

interface PagefindModule {
  options?(options: { excerptLength?: number }): Promise<void> | void;
  preload?(query: string): Promise<void> | void;
  debouncedSearch(
    query: string,
    options?: { excerptLength?: number },
    debounceTimeoutMs?: number,
  ): Promise<PagefindSearchResponse | null>;
}

const HIT_LABELS: Record<SearchHitType, string> = {
  title: "标题",
  tag: "标签",
  description: "摘要",
  body: "正文",
};

const RESULT_LIMIT = 8;

class HomeSearchElement extends HTMLElement {
  private overlay: HTMLDivElement | null = this.querySelector("[data-search-overlay]");
  private trigger: HTMLButtonElement | null = this.querySelector("[data-search-trigger]");
  private closeButton: HTMLButtonElement | null = this.querySelector("[data-search-close]");
  private input: HTMLInputElement | null = this.querySelector("[data-search-input]");
  private status: HTMLParagraphElement | null = this.querySelector("[data-search-status]");
  private results: HTMLUListElement | null = this.querySelector("[data-search-results]");
  private pagefind: PagefindModule | null = null;
  private searchToken = 0;

  connectedCallback(): void {
    if (
      !this.overlay ||
      !this.trigger ||
      !this.closeButton ||
      !this.input ||
      !this.status ||
      !this.results
    ) {
      return;
    }

    this.trigger.addEventListener("click", this.handleOpen);
    this.closeButton.addEventListener("click", this.handleClose);
    this.overlay.addEventListener("click", this.handleOverlayClick);
    this.input.addEventListener("input", this.handleInput);
    this.input.addEventListener("keydown", this.handleInputKeydown);
    document.addEventListener("keydown", this.handleDocumentKeydown);
  }

  disconnectedCallback(): void {
    this.trigger?.removeEventListener("click", this.handleOpen);
    this.closeButton?.removeEventListener("click", this.handleClose);
    this.overlay?.removeEventListener("click", this.handleOverlayClick);
    this.input?.removeEventListener("input", this.handleInput);
    this.input?.removeEventListener("keydown", this.handleInputKeydown);
    document.removeEventListener("keydown", this.handleDocumentKeydown);
  }

  private handleOpen = async (): Promise<void> => {
    if (!this.overlay || !this.input || !this.status) {
      return;
    }

    this.overlay.hidden = false;
    this.trigger?.setAttribute("aria-expanded", "true");
    document.body.classList.add("search-open");
    this.status.textContent = "正在准备搜索索引…";
    this.input.focus();

    try {
      await this.ensurePagefind();
      this.status.textContent = "输入关键词开始搜索，按 Esc 退出。";
    } catch (error) {
      console.error(error);
      this.status.textContent = "搜索索引尚未生成。请先执行 `pnpm build` 后再试。";
    }
  };

  private handleClose = (): void => {
    if (!this.overlay || !this.input || !this.status || !this.results) {
      return;
    }

    this.overlay.hidden = true;
    this.trigger?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("search-open");
    this.input.value = "";
    this.status.textContent = "输入关键词开始搜索，按 Esc 退出。";
    this.results.innerHTML = "";
    this.searchToken += 1;
    this.trigger?.focus();
  };

  private handleOverlayClick = (event: MouseEvent): void => {
    if (event.target === this.overlay) {
      this.handleClose();
    }
  };

  private handleInputKeydown = (event: KeyboardEvent): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      this.handleClose();
    }
  };

  private handleDocumentKeydown = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && this.overlay && !this.overlay.hidden) {
      event.preventDefault();
      this.handleClose();
    }
  };

  private handleInput = async (): Promise<void> => {
    if (!this.input || !this.status || !this.results) {
      return;
    }

    const query = this.input.value.trim();
    if (!query) {
      this.status.textContent = "输入关键词开始搜索，按 Esc 退出。";
      this.results.innerHTML = "";
      return;
    }

    this.status.textContent = "正在搜索…";
    const searchToken = ++this.searchToken;

    try {
      const pagefind = await this.ensurePagefind();
      await pagefind.preload?.(query);
      const search = await pagefind.debouncedSearch(query, { excerptLength: 18 }, 120);
      if (search === null || searchToken !== this.searchToken) {
        return;
      }

      const entries = await Promise.all(
        search.results.slice(0, RESULT_LIMIT).map((result: PagefindSearchResultHandle) => result.data()),
      );

      if (searchToken !== this.searchToken) {
        return;
      }

      this.renderResults(query, entries);
    } catch (error) {
      console.error(error);
      this.status.textContent = "搜索失败，请稍后重试。";
    }
  };

  private async ensurePagefind(): Promise<PagefindModule> {
    if (this.pagefind) {
      return this.pagefind;
    }

    const loadPagefind = new Function(
      "return import('/pagefind/pagefind.js');",
    ) as () => Promise<PagefindModule>;
    const pagefind = await loadPagefind();
    await pagefind.options?.({ excerptLength: 18 });
    this.pagefind = pagefind;
    return pagefind;
  }

  private renderResults(query: string, entries: PagefindSearchEntry[]): void {
    if (!this.results || !this.status) {
      return;
    }

    if (entries.length === 0) {
      this.status.textContent = `没有找到和“${query}”相关的文章。`;
      this.results.innerHTML = "";
      return;
    }

    this.status.textContent = `找到 ${entries.length} 条结果。`;
    this.results.innerHTML = entries
      .map((entry: PagefindSearchEntry) => this.renderResultItem(query, entry))
      .join("");

    this.results.querySelectorAll<HTMLAnchorElement>("a").forEach((anchor) => {
      anchor.addEventListener("click", () => {
        this.handleClose();
      });
    });
  }

  private renderResultItem(query: string, entry: PagefindSearchEntry): string {
    const title = `${entry.meta?.title ?? "未命名文章"}`;
    const description = `${entry.meta?.description ?? ""}`;
    const tags = `${entry.meta?.tags ?? ""}`
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    const hitType = inferSearchHitType(query, {
      title,
      description,
      tags,
      excerpt: entry.excerpt ?? "",
    });
    const normalizedExcerpt = normalizeExcerpt(entry.excerpt ?? "", description || title);
    const tagList = tags
      .map((tag) => `<li class="search-tag">#${highlightText(tag, query)}</li>`)
      .join("");

    return `
      <li class="search-result-item">
        <a class="search-result-link" href="${entry.url}">
          <div class="search-result-meta">
            <span class="search-hit-badge">${HIT_LABELS[hitType]}</span>
            ${tagList ? `<ul class="search-tag-list">${tagList}</ul>` : ""}
          </div>
          <h3 class="search-result-title">${highlightText(title, query)}</h3>
          <p class="search-result-excerpt">${normalizedExcerpt}</p>
        </a>
      </li>
    `;
  }
}

if (!customElements.get("home-search")) {
  customElements.define("home-search", HomeSearchElement);
}
