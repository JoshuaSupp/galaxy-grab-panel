import { storeClass } from "../../classes/GamePlay";
import { gameSDKV2 } from "../../websocket";

export class UsernamePopup {
  private backdropEl: HTMLElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  private acceptBtnEl: HTMLButtonElement | null = null;
  private errorEl: HTMLElement | null = null;

  mount() {
    if (!document.getElementById("username-popup-backdrop")) {
      document.body.insertAdjacentHTML("beforeend", this.template());
    }
    this.backdropEl = document.getElementById("username-popup-backdrop");
    this.inputEl = document.getElementById("username-popup-input") as HTMLInputElement | null;
    this.acceptBtnEl = document.getElementById("username-popup-accept") as HTMLButtonElement | null;
    this.errorEl = document.getElementById("username-popup-error");

    this.lockBackground();
    this.show();

    // Bind events
    this.inputEl?.addEventListener("input", () => this.onInput());
    this.acceptBtnEl?.addEventListener("click", () => this.accept());
    this.inputEl?.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        this.accept();
      }
    });

    // Prevent closing by clicking backdrop; user must enter a username
    this.backdropEl?.addEventListener("click", (e: MouseEvent) => {
      // Stop propagation to avoid accidental close
      e.stopPropagation();
    });

    // Autofocus input
    setTimeout(() => this.inputEl?.focus(), 0);
  }

  private show() {
    this.backdropEl?.classList.remove("hide");
    document.body.style.overflow = "hidden";
    this.updateAcceptButtonState();
  }

  private hide() {
    this.backdropEl?.classList.add("hide");
    document.body.style.overflow = "";
  }

  private lockBackground() {
    const bodyMain = document.getElementById("gamePlayBodyMain");
    if (bodyMain) {
      bodyMain.classList.add("username-locked");
    }
  }

  private unlockBackground() {
    const bodyMain = document.getElementById("gamePlayBodyMain");
    if (bodyMain) {
      bodyMain.classList.remove("username-locked");
    }
  }

  private onInput() {
    // Clear error when typing
    if (this.errorEl) this.errorEl.textContent = "";
    this.updateAcceptButtonState();
  }

  private updateAcceptButtonState() {
    const value = (this.inputEl?.value || "").trim();
    const isValid = this.validate(value);
    if (this.acceptBtnEl) {
      this.acceptBtnEl.disabled = !isValid;
    }
  }

  private validate(value: string) {
    // Basic username policy: 3-20 chars, letters/numbers/_/-
    if (!value) return false;
    if (value.length < 3 || value.length > 20) return false;
    const re = /^[a-zA-Z0-9_-]+$/;
    return re.test(value);
  }

  private accept() {
    const value = (this.inputEl?.value || "").trim();
    if (!this.validate(value)) {
      if (this.errorEl) {
        this.errorEl.textContent = "Enter 3–20 characters: letters, numbers, _ or -";
      }
      this.updateAcceptButtonState();
      return;
    }
    try {
      if (gameSDKV2?.updateUserInfo) {
        gameSDKV2.updateUserInfo({ userAlias: value, avatar: "" });
      } else {
        //console.warn("[UsernamePopup] gameSDKV2.updateUserInfo is not available");
      }
    } catch (err) {
      //console.warn("[UsernamePopup] Failed to send updateUserInfo:", err);
    }
    try {
      storeClass.setPlayerState({ username: value });
    } catch (err) {
      //console.warn("[UsernamePopup] Failed to persist username:", err);
    }
    this.unlockBackground();
    this.hide();
  }

  private template(): string {
    const existing = (window as any).storeClass?.getPlayer?.()?.username || "";
    return `
      <div id="username-popup-backdrop" class="username-popup-backdrop">
        <div class="username-popup-modal" role="dialog" aria-modal="true" aria-label="Enter Username">
          <div class="username-popup-header">
          </div>

          <div class="username-popup-body">
            <label for="username-popup-input" class="username-popup-label">Nickname</label>
            <input id="username-popup-input" class="username-popup-input" type="text" placeholder="Choose a Nickname" value="${existing}" maxlength="20" />
            <div id="username-popup-info" class="username-popup-info">Must be 3 - 32 characters. containing only English letters and numbers</div>
          </div>

          <div class="username-popup-actions">
            <button id="username-popup-accept" class="username-popup-accept" disabled>Accept</button>
          </div>
        </div>
      </div>
    `;
  }
}