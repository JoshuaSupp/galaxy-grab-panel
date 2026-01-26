import { AvatarPopup } from "./avatarPopup";
import { MyBetHistoryPopup } from "./myBetHistoryPopup";
import { storeClass } from "../../../classes/GamePlay";
import { gameSDKV2 } from "../../../websocket";
import { playerAvatar } from "../../../pkg";
import { HowToPlayPopup } from "./howtoPlayPopup";
import { GameRulesPopup } from "./gameRulesPopup";
import { GameLimitsPopup } from "./gameLimitsPopup";
import { initializeTranslation, getTranslatedText } from "../../../helpers/translationHelper";
import { SoundService } from "../../../services/soundService";

export class HamburgerMenu {
  private backdropEl: HTMLElement | null = null;
  private closeBtnEl: HTMLElement | null = null;
  private avatarPopup: AvatarPopup | null = null;
  private betHistoryPopup: MyBetHistoryPopup | null = null;
  private configAvatar: string = "";
  private howToPlayPopup: HowToPlayPopup | null = null;
  private gameLimitsPopup: GameLimitsPopup | null = null;
  private gameRulesPopup: GameRulesPopup = GameRulesPopup.getInstance();

  constructor () {
    initializeTranslation();
  }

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
      ? `./assets/icons/avatars/${n}.webp`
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
   

  private sendToggleMessageToIframe(
    setting: "sound" | "music" | "animation",
    enabled: boolean
  ) {
    const iframe = document.getElementById(
      "gameplayIframe"
    ) as HTMLIFrameElement | null;
    if (!iframe || !iframe.contentWindow) {
      return;
    }

    let type: string;
    if (setting === "sound") {
      type = "SOUND_TOGGLE";
    } else if (setting === "music") {
      type = "MUSIC_TOGGLE";
    } else {
      type = "STOP_BACKGROUND";
    }

    console.log("[HamburgerMenu] Sending iframe toggle message", {
      type,
      setting,
      enabled,
    });

    if (type === "STOP_BACKGROUND") {
      iframe.contentWindow.postMessage(
        {
          type,
          data: !enabled,
        },
        "*"
      );
    } else {
      iframe.contentWindow.postMessage(
        {
          type,
          setting,
          enabled,
        },
        "*"
      );
    }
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

    if (!this.betHistoryPopup) {
      this.betHistoryPopup = new MyBetHistoryPopup();
      this.betHistoryPopup.mount();
    }

    if (!this.howToPlayPopup) {
      this.howToPlayPopup = new HowToPlayPopup();
      this.howToPlayPopup.mount();
    }

    if (!this.gameLimitsPopup) {
      this.gameLimitsPopup = new GameLimitsPopup();
      this.gameLimitsPopup.mount();
    }

    const changeAvatarBtn = document.getElementById("hamburger-change-avatar");
    changeAvatarBtn?.addEventListener("click", () => {
      SoundService.getInstance().playTabSwitchSound();
      this.avatarPopup?.show();
      this.close();
    });

    // Add click handler for My Bet History
    const myBetHistoryBtn = document.getElementById("my-bet-history-btn");
    if (myBetHistoryBtn) {
      myBetHistoryBtn.addEventListener("click", () => {
        this.betHistoryPopup?.open();
        this.close();
      });
      (myBetHistoryBtn as HTMLElement).style.cursor = "pointer";
    }

    const howToPlayBtn = document.getElementById("how-to-play-btn");
    if (howToPlayBtn) {
      howToPlayBtn.addEventListener("click", () => {
        this.howToPlayPopup?.open();
        this.close();
      });
      (howToPlayBtn as HTMLElement).style.cursor = "pointer";
    }

    const gameLimitsBtn = document.getElementById("game-limits-btn");
    if (gameLimitsBtn) {
      gameLimitsBtn.addEventListener("click", () => {
        this.gameLimitsPopup?.open();
        this.close();
      });
      (gameLimitsBtn as HTMLElement).style.cursor = "pointer";
    }

    const gameRulesBtn = document.getElementById("game-rules-btn");
    if (gameRulesBtn) {
      gameRulesBtn.addEventListener("click", () => {
        this.gameRulesPopup.open();
        this.close();
      });
      (gameRulesBtn as HTMLElement).style.cursor = "pointer";
    }

    const toggleSwitches = document.querySelectorAll(".menu-item-toggle .toggle-switch");
    toggleSwitches.forEach((toggle) => {
      toggle.addEventListener("click", (e) => {
        SoundService.getInstance().playTabSwitchSound();
        e.preventDefault();
        const checkbox = toggle.querySelector('input[type="checkbox"]') as HTMLInputElement;
        if (checkbox) {
          checkbox.checked = !checkbox.checked;
          toggle.classList.toggle("on", checkbox.checked);
          const settingKey = toggle
            .closest(".menu-item-toggle")
            ?.getAttribute("data-setting") as "sound" | "music" | "animation" | null;
          console.log(`${settingKey} toggled:`, checkbox.checked);

          if (settingKey) {
            localStorage.setItem(settingKey, String(checkbox.checked));
            this.sendToggleMessageToIframe(settingKey, checkbox.checked);
          }
        }
      });
    });

    toggleSwitches.forEach((toggle) => {
      const checkbox = toggle.querySelector('input[type="checkbox"]') as HTMLInputElement;
      const settingKey = toggle
        .closest(".menu-item-toggle")
        ?.getAttribute("data-setting") as "sound" | "music" | "animation" | null;

      if (settingKey && checkbox) {
        this.sendToggleMessageToIframe(settingKey, checkbox.checked);
      }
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

    // Read settings from localStorage (default to true if not set)
    const isSoundOn = localStorage.getItem("sound") !== "false";
    const isMusicOn = localStorage.getItem("music") !== "false";
    const isAnimationOn = localStorage.getItem("animation") !== "false";

    return `
      <div id="hamburger-backdrop" class="hamburger-menu-backdrop hide">
        <div class="hamburger-menu-panel" role="dialog" aria-modal="true" aria-label="Menu">
          <button id="hamburger-close-btn" class="hamburger-close" aria-label="Close">
            <img src="./assets/icons/hamburger-close-icon.svg" style="width: 16px; height: 16px;" alt="Close"/>
          </button>
          <div class="hamburger-menu-content">
            <div class="hamburger-user-header">
              <div class="hamburger-user-left">
                <img class="hamburger-user-avatar" src="./assets/icons/avatars/0.webp" alt="user-avatar" />
                <div class="hamburger-user-info">
                  <div class="hamburger-user-name">${displayName}</div>
                </div>
              </div>
              <button id="hamburger-change-avatar" class="hamburger-change-avatar">
                <img class="hamburger-change-avatar-icon" src="./assets/icons/user-icon.svg" alt="change-avatar" />
                <span class="hamburger-change-avatar-text">${getTranslatedText("Change Avatar")}</span>
              </button>
            </div>
            <ul class="hamburger-menu-list">
              <li class="menu-item-toggle" data-setting="sound">
                <span>${getTranslatedText("Sound")}</span>
                <label class="toggle-switch ${isSoundOn ? "on" : ""}">
                  <input type="checkbox" ${isSoundOn ? "checked" : ""}>
                  <span class="toggle-track">
                    <span class="toggle-thumb"></span>
                  </span>
                </label>
              </li>
              <li class="menu-item-toggle" data-setting="music">
                <span>${getTranslatedText("Music")}</span>
                <label class="toggle-switch ${isMusicOn ? "on" : ""}">
                  <input type="checkbox" ${isMusicOn ? "checked" : ""}>
                  <span class="toggle-track">
                    <span class="toggle-thumb"></span>
                  </span>
                </label>
              </li>
              <li class="menu-item-toggle" data-setting="animation">
                <span>${getTranslatedText("Animation")}</span>
                <label class="toggle-switch ${isAnimationOn ? "on" : ""}">
                  <input type="checkbox" ${isAnimationOn ? "checked" : ""}>
                  <span class="toggle-track">
                    <span class="toggle-thumb"></span>
                  </span>
                </label>
              </li>
              <li id="my-bet-history-btn">${getTranslatedText("My Bet History")}</li>
              <li id="game-limits-btn">${getTranslatedText("Game Limits")}</li>
              <li id="how-to-play-btn">${getTranslatedText("How To Play")}</li>
              <li id="game-rules-btn">${getTranslatedText("Game Rules")}</li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }
}
