import { storeClass } from "../../../classes/GamePlay";
import { gameSDKV2 } from "../../../websocket";
import { getTranslatedText, initializeTranslation } from "../../../helpers/translationHelper";

export class GameLimitsPopup {
  private backdropEl: HTMLElement | null = null;
  private closeBtnEl: HTMLElement | null = null;
  private minBetValueEl: HTMLElement | null = null;
  private maxBetValueEl: HTMLElement | null = null;
  private maxWinValueEl: HTMLElement | null = null;
  private crashService: any
  private minBetValueConfig: number = 0;
  private maxBetValueConfig: number = 0;
  private maxProfitValueConfig: number = 0;
  private currencyCode: string = "";



  constructor() {
    this.crashService = gameSDKV2;
    const config = this.crashService.getConfig();
    console.log("config", config);
    this.minBetValueConfig = config?.gameSettings?.currencySettings?.minBet || 0;
    this.maxBetValueConfig = config?.gameSettings?.currencySettings?.maxBet || 0;
    this.maxProfitValueConfig = config?.gameSettings?.currencySettings?.maxProfit || 0;
    this.currencyCode = config?.gameSettings?.currencySettings?.currencyCode || "";
    initializeTranslation();
  }

  mount() {
    const modalRoot = document.body;
    if (!document.getElementById("game-limits-backdrop")) {
      modalRoot.insertAdjacentHTML("beforeend", this.template());
    }
    this.backdropEl = document.getElementById("game-limits-backdrop");
    this.closeBtnEl = document.getElementById("game-limits-close-btn");
    this.minBetValueEl = document.getElementById("game-limits-min-bet");
    this.maxBetValueEl = document.getElementById("game-limits-max-bet");
    this.maxWinValueEl = document.getElementById("game-limits-max-win");

    this.backdropEl?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.backdropEl) {
        this.close();
      }
    });

    this.closeBtnEl?.addEventListener("click", () => this.close());

    document.addEventListener("keydown", this.handleKeydown);

     if (this.backdropEl) {
        const bodyEl = this.backdropEl.querySelector(".game-limits-body") as HTMLElement;
        if (bodyEl) {
            this.enableDragScroll(bodyEl);
        }
    }
  }

    private enableDragScroll(element: HTMLElement) {
    let isDown = false;
    let startX: number;
    let startY: number;
    let scrollTop: number;
    let scrollLeft: number;
    let hasMoved = false;

    element.addEventListener("mousedown", (e) => {
      isDown = true;
      hasMoved = false;
      element.classList.add("active");
      startX = e.pageX - element.offsetLeft;
      startY = e.pageY - element.offsetTop;
      scrollLeft = element.scrollLeft;
      scrollTop = element.scrollTop;
      element.style.cursor = "grabbing";
    });

    element.addEventListener("mouseleave", () => {
      isDown = false;
      element.classList.remove("active");
      element.style.cursor = "grab";
    });

    element.addEventListener("mouseup", () => {
      isDown = false;
      element.classList.remove("active");
      element.style.cursor = "grab";
    });

    element.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - element.offsetLeft;
      const y = e.pageY - element.offsetTop;
      const walkX = (x - startX) * 1; 
      const walkY = (y - startY) * 1;
      
      if (Math.abs(walkX) > 5 || Math.abs(walkY) > 5) {
          hasMoved = true;
      }

      element.scrollLeft = scrollLeft - walkX;
      element.scrollTop = scrollTop - walkY;
    });

    element.addEventListener("click", (e) => {
        if (hasMoved) {
            e.preventDefault();
            e.stopPropagation();
            hasMoved = false;
        }
    }, true);

    element.style.cursor = "grab";
  }

  private handleKeydown = (e: KeyboardEvent) => {
    if (
      e.key === "Escape" &&
      this.backdropEl &&
      !this.backdropEl.classList.contains("hide")
    ) {
      this.close();
    }
  };

  open() {
    if (
      !this.backdropEl &&
      !document.getElementById("game-limits-backdrop")
    ) {
      this.mount();
      this.backdropEl = document.getElementById("game-limits-backdrop");
      this.closeBtnEl = document.getElementById("game-limits-close-btn");
      this.minBetValueEl = document.getElementById("game-limits-min-bet");
      this.maxBetValueEl = document.getElementById("game-limits-max-bet");
      this.maxWinValueEl = document.getElementById("game-limits-max-win");
    }

    this.updateValues();

    if (this.backdropEl) {
      this.backdropEl.classList.remove("hide");
      document.body.style.overflow = "hidden";
    }
  }

  close() {
    if (this.backdropEl) {
      this.backdropEl.remove();
      this.backdropEl = null;
      document.body.style.overflow = "";
    }
  }

  private updateValues() {
    const config =
      storeClass?.getConfig?.() ||
      (window as any).storeClass?.getConfig?.() ||
      {};

    const currencyConfig = config.currency || {};
    const currencyCode = this.currencyCode;
    const decimals =
      typeof currencyConfig.decimal === "number"
        ? currencyConfig.decimal
        : 2;

    const formatAmount = (value: number) => {
      const safeValue = Number.isFinite(value) ? value : 0;
      return safeValue.toFixed(decimals);
    };

    const minBet = Number(this.minBetValueConfig ?? 0);
    const maxBet = Number(this.maxBetValueConfig ?? 0);
    const maxWin =
      typeof this.maxProfitValueConfig === "number"
        ? this.maxProfitValueConfig
        : maxBet

    const suffix = currencyCode ? ` ${currencyCode}` : "";

    if (this.minBetValueEl) {
      this.minBetValueEl.textContent = `${formatAmount(minBet)}${suffix}`;
    }
    if (this.maxBetValueEl) {
      this.maxBetValueEl.textContent = `${formatAmount(maxBet)}${suffix}`;
    }
    if (this.maxWinValueEl) {
      this.maxWinValueEl.textContent = `${formatAmount(maxWin)}${suffix}`;
    }
  }

  private template(): string {
    return `
      <div
        id="game-limits-backdrop"
        class="game-limits-backdrop hide"
      >
        <div
          class="game-limits-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Game limits"
        >
          <div class="game-limits-header">
            <span class="game-limits-header-title">
              ${getTranslatedText("Game Limits")}
            </span>
            <button
              id="game-limits-close-btn"
              class="game-limits-close"
              type="button"
              aria-label="Close"
            >
              <img
                src="./assets/icons/hamburger-close-icon.svg"
                style="width: 16px; height: 16px;"
                alt="Close"
              />
            </button>
          </div>
          <div class="game-limits-body">
            <div class="game-limits-row">
              <div class="game-limits-label">${getTranslatedText("Minimum bet")}</div>
              <div class="game-limits-value">
                <span
                  id="game-limits-min-bet"
                  class="game-limits-badge"
                >
                  0.00
                </span>
              </div>
            </div>
            <div class="game-limits-row">
              <div class="game-limits-label">${getTranslatedText("Maximum bet")}</div>
              <div class="game-limits-value">
                <span
                  id="game-limits-max-bet"
                  class="game-limits-badge"
                >
                  0.00
                </span>
              </div>
            </div>
            <div class="game-limits-row">
              <div class="game-limits-label">${getTranslatedText("Maximum win for one bet")}</div>
              <div class="game-limits-value">
                <span
                  id="game-limits-max-win"
                  class="game-limits-badge"
                >
                  0.00
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

