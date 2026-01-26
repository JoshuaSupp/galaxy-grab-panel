import { GameRulesPopup } from "./gameRulesPopup";
import { getTranslatedText, initializeTranslation } from "../../../helpers/translationHelper";



export class HowToPlayPopup {
  private backdropEl: HTMLElement | null = null;
  private closeBtnEl: HTMLElement | null = null;
  private gameRulesPopup: GameRulesPopup = GameRulesPopup.getInstance();

  constructor (){
    initializeTranslation();
  }

  mount() {
    const modalRoot = document.body;
    if (!document.getElementById("howto-play-backdrop")) {
      modalRoot.insertAdjacentHTML("beforeend", this.template());
    }
    this.backdropEl = document.getElementById("howto-play-backdrop");
    this.closeBtnEl = document.getElementById("howto-play-close-btn");

    this.backdropEl?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.backdropEl) {
        this.close();
      }
    });

    this.closeBtnEl?.addEventListener("click", () => this.close());

    document.addEventListener("keydown", this.handleKeydown);

    const rulesBtn = document.querySelector(
      ".howto-play-rules-btn"
    ) as HTMLAnchorElement | null;
    if (rulesBtn) {
      rulesBtn.addEventListener("click", (e: MouseEvent) => {
        e.preventDefault();
        // this.close();
        this.gameRulesPopup.open();
      });
    }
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
      !document.getElementById("howto-play-backdrop")
    ) {
      this.mount();
      this.backdropEl = document.getElementById("howto-play-backdrop");
      this.closeBtnEl = document.getElementById("howto-play-close-btn");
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
    return `
      <div
        id="howto-play-backdrop"
        class="howto-play-backdrop hide"
      >
        <div
          class="howto-play-panel"
          role="dialog"
          aria-modal="true"
          aria-label="How to play"
        >
          <div class="howto-play-header">
            <span class="howto-play-header-title">
              ${getTranslatedText("How To Play?")}
            </span>
            <button
              id="howto-play-close-btn"
              class="howto-play-close"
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


            <div class="howto-play-steps">
              <div class="howto-play-step">
                <div class="howto-play-step-icon">
                  <span class="howto-play-step-number">01</span>
                  <img
                    src="./assets/icons/cash-money.webp"
                    alt="Step 1"
                  />
                </div>
                <div class="howto-play-step-text">
                  ${getTranslatedText("Make a bet, or even two at the same time and wait for the round to start.")}
                </div>
              </div>

              <div class="howto-play-step">
                <div class="howto-play-step-icon" style="gap: 3px;">
                  <span class="howto-play-step-number">02</span>
                  <img  style="width: 30px; height: 30px;"
                    src="./assets/icons/galaxygrabicon.webp"
                    alt="Step 2"
                  />
                </div>
                <div class="howto-play-step-text">
                  ${getTranslatedText("Watch the spaceship move. Your win is bet multiplied by the round multiplier.")}
                </div>
              </div>

              <div class="howto-play-step">
                <div class="howto-play-step-icon">
                  <span class="howto-play-step-number">03</span>
                  <img
                    src="./assets/icons/cashoutbags.webp"
                    alt="Step 3"
                  />
                </div>
                <div class="howto-play-step-text">
                  ${getTranslatedText("Cash out before the spaceship crashes and the money is yours.")}
                </div>
              </div>
            </div>

            <a class="howto-play-rules-btn" href="#">
              ${getTranslatedText("detailed rules")}
            </a>
          </div>
        </div>
      </div>
    `;
  }
}
