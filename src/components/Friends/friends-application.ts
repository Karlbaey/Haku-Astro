import {
  buildFriendIssueUrl,
  type FriendApplicationInput,
  type FriendsApplicationConfig,
} from "../../lib/friends.ts";

class FriendsApplicationElement extends HTMLElement {
  private dialog: HTMLDialogElement | null = this.querySelector("[data-friends-dialog]");
  private openButton: HTMLButtonElement | null = this.querySelector("[data-friends-open]");
  private closeButtons: NodeListOf<HTMLButtonElement> = this.querySelectorAll("[data-friends-close]");
  private form: HTMLFormElement | null = this.querySelector("[data-friends-form]");
  private config: FriendsApplicationConfig | null = null;

  connectedCallback(): void {
    this.config = this.readConfig();

    this.openButton?.addEventListener("click", this.handleOpen);
    this.closeButtons.forEach((button) => {
      button.addEventListener("click", this.handleClose);
    });
    this.dialog?.addEventListener("click", this.handleBackdropClick);
    this.form?.addEventListener("submit", this.handleSubmit);
  }

  disconnectedCallback(): void {
    this.openButton?.removeEventListener("click", this.handleOpen);
    this.closeButtons.forEach((button) => {
      button.removeEventListener("click", this.handleClose);
    });
    this.dialog?.removeEventListener("click", this.handleBackdropClick);
    this.form?.removeEventListener("submit", this.handleSubmit);
  }

  private readConfig(): FriendsApplicationConfig | null {
    const raw = this.dataset.config;
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as FriendsApplicationConfig;
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  private handleOpen = (): void => {
    document.body.classList.add("friends-dialog-open");
    this.dialog?.showModal();
  };

  private handleClose = (): void => {
    document.body.classList.remove("friends-dialog-open");
    this.dialog?.close();
  };

  private handleBackdropClick = (event: MouseEvent): void => {
    if (event.target === this.dialog) {
      this.handleClose();
    }
  };

  private handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();

    if (!this.form || !this.config) {
      return;
    }

    const formData = new FormData(this.form);
    const values = Object.fromEntries(formData.entries()) as Record<string, FormDataEntryValue>;
    const payload: FriendApplicationInput = {
      name: `${values.name ?? ""}`,
      url: `${values.url ?? ""}`,
      description: `${values.description ?? ""}`,
      site: `${values.site ?? ""}`,
      avatar: `${values.avatar ?? ""}`,
      tags: `${values.tags ?? ""}`,
    };

    const issueUrl = buildFriendIssueUrl(this.config, payload);
    window.location.href = issueUrl.toString();
  };
}

if (!customElements.get("friends-application")) {
  customElements.define("friends-application", FriendsApplicationElement);
}
