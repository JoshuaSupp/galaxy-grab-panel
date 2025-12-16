import { AvatarPopup } from "./avatarPopup";
import { storeClass } from "../../../classes/GamePlay";
import { gameSDKV2 } from "../../../websocket";
import { playerAvatar } from "../../../pkg";

export class HamburgerMenu {
  private backdropEl: HTMLElement | null = null;
  private closeBtnEl: HTMLElement | null = null;
  private avatarPopup: AvatarPopup | null = null;
  private configAvatar: string = "";

  private getAvatarSrc(id?: string | number): string {
    const configHasValue =
      this.configAvatar !== undefined &&
      this.configAvatar !== null &&
      this.configAvatar.trim() !== "";
    let effectiveId: string;
    if (configHasValue) {
      effectiveId = this.configAvatar.trim();
    } else {
      const idStr = id !== undefined && id !== null ? String(id) : "";
      const idHasValue = idStr.trim() !== "";
      effectiveId = idHasValue ? idStr.trim() : "0";
    }
    const n = Number(effectiveId);
    return Number.isInteger(n) && n >= 0 && n <= 10
      ? `./assets/icons/avatars/${n}.jpg`
      : `./assets/icons/user-icon.svg`;
  }

  private formatUsername(username: string): string {
    if (!username || username.length <= 2) {
      return username;
    }
    const firstChar = username.charAt(0);
    const lastChar = username.charAt(username.length - 1);
    const middleLength = username.length - 2;
    const asterisks = '*'.repeat(Math.min(middleLength, 5));
    return `${firstChar}${asterisks}${lastChar}`;
  }

  private getTruncatedName(name: string | null | undefined): string {
    const displayName = name || "Player";
    return this.formatUsername(displayName);
  }
   

  mount() {
    const modalRoot = document.body;
    if (!document.getElementById("hamburger-backdrop")) {
      modalRoot.insertAdjacentHTML("beforeend", this.template());
    }
    this.backdropEl = document.getElementById("hamburger-backdrop");
    this.closeBtnEl = document.getElementById("hamburger-close-btn");
    const hamburgerIcon = (document.getElementById("hamburgerIcon") ||
      document.querySelector(".hamburger-icon")) as HTMLElement | null;
    if (hamburgerIcon) {
      hamburgerIcon.style.cursor = "pointer";
      hamburgerIcon.addEventListener("click", () => this.open());
      hamburgerIcon.addEventListener("touchend", () => this.open(), { passive: true });
      hamburgerIcon.addEventListener("keydown", (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") this.open();
      });
    }
    this.backdropEl?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.backdropEl) this.close();
    });
    this.closeBtnEl?.addEventListener("click", () => this.close());
    document.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Escape") this.close();
    });

    if (!this.avatarPopup) {
      this.avatarPopup = new AvatarPopup();
      this.avatarPopup.mount();
    }

    const changeAvatarBtn = document.getElementById("hamburger-change-avatar");
    changeAvatarBtn?.addEventListener("click", () => {
      this.avatarPopup?.show();
      this.close();
    });

    const toggleSwitches = document.querySelectorAll('.menu-item-toggle .toggle-switch');
    toggleSwitches.forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const checkbox = toggle.querySelector('input[type="checkbox"]') as HTMLInputElement;
        if (checkbox) {
          checkbox.checked = !checkbox.checked;
          toggle.classList.toggle('on', checkbox.checked);
          const settingName = toggle.closest('.menu-item-toggle')?.querySelector('span')?.textContent;
          console.log(`${settingName} toggled:`, checkbox.checked);
        }
      });
    });

    const nameEl = document.querySelector(".hamburger-user-name") as HTMLElement | null;
    const avatarEl = document.querySelector(".hamburger-user-avatar") as HTMLImageElement | null;

    const updateHeader = (player: any) => {
      if (nameEl) nameEl.textContent = this.getTruncatedName(player?.username);
      const id =  player?.avatar;
      //console.log("player?.avatar", player?.avatar);
      if (avatarEl) avatarEl.src = this.getAvatarSrc(id);
    };

    const initialPlayer = storeClass?.getPlayer?.() || {};
    updateHeader(initialPlayer);
    storeClass?.onPlayerChange?.(updateHeader);
    storeClass?.onPlayerBalance?.(updateHeader);
  }

  open() {
    if (!this.backdropEl && !document.getElementById("hamburger-backdrop")) {
      this.mount();
      this.backdropEl = document.getElementById("hamburger-backdrop");
    }
    if (this.backdropEl) {
      this.backdropEl.classList.remove("hide");
      document.body.style.overflow = "hidden";
    }
  }

  close() {
    if (this.backdropEl) {
      this.backdropEl.classList.add("hide");
      document.body.style.overflow = "";
    }
  }

  private template(): string {
    // Pull username from storeClass with safe fallbacks
    const player =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).storeClass?.getPlayer?.() || null;
    const displayName = player?.username || "Player";

    return `
      <div id="hamburger-backdrop" class="hamburger-menu-backdrop hide">
        <div class="hamburger-menu-panel" role="dialog" aria-modal="true" aria-label="Menu">
          <button id="hamburger-close-btn" class="hamburger-close" aria-label="Close">✕</button>
          <div class="hamburger-menu-content">
            <div class="hamburger-user-header">
              <div class="hamburger-user-left">
                <img class="hamburger-user-avatar" src="./assets/icons/avatars/0.jpg" alt="user-avatar" />
                <div class="hamburger-user-info">
                  <div class="hamburger-user-name">${displayName}</div>
                </div>
              </div>
              <button id="hamburger-change-avatar" class="hamburger-change-avatar">
                <img class="hamburger-change-avatar-icon" src="./assets/icons/user-icon.svg" alt="change-avatar" />
                <span class="hamburger-change-avatar-text">Change Avatar</span>
              </button>
            </div>
            <ul class="hamburger-menu-list">
              <li class="menu-item-toggle">
                <span>Sound</span>
                <label class="toggle-switch on">
                  <input type="checkbox" checked>
                  <span class="toggle-track">
                    <span class="toggle-thumb"></span>
                  </span>
                </label>
              </li>
              <li class="menu-item-toggle">
                <span>Music</span>
                <label class="toggle-switch on">
                  <input type="checkbox" checked>
                  <span class="toggle-track">
                    <span class="toggle-thumb"></span>
                  </span>
                </label>
              </li>
              <li class="menu-item-toggle">
                <span>Animation</span>
                <label class="toggle-switch on">
                  <input type="checkbox" checked>
                  <span class="toggle-track">
                    <span class="toggle-thumb"></span>
                  </span>
                </label>
              </li>
              <li>My Bet History</li>
              <li>How To Play</li>
              <li>Game Rules</li>
              <li>Provably Fair Settings</li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }
}