import { ProvablyFairPopup } from "./provablyFairPopup";
import { initializeTranslation, getTranslatedText } from "../../../helpers/translationHelper";

export class GameRulesPopup {
  private static instance: GameRulesPopup | null = null;

  static getInstance(): GameRulesPopup {
    if (!GameRulesPopup.instance) {
      GameRulesPopup.instance = new GameRulesPopup();
    }
    return GameRulesPopup.instance;
  }

  private backdropEl: HTMLElement | null = null;
  private closeBtnEl: HTMLElement | null = null;
  private mounted = false;
  private provablyFairPopup = new ProvablyFairPopup();

  constructor() {
    initializeTranslation();
  }

  mount() {
    if (this.mounted) return;

    const modalRoot = document.body;
    if (!document.getElementById("game-rules-backdrop")) {
      modalRoot.insertAdjacentHTML("beforeend", this.template());
    }

    this.backdropEl = document.getElementById("game-rules-backdrop");
    this.closeBtnEl = document.getElementById("game-rules-close-btn");

    this.backdropEl?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.backdropEl) {
        this.close();
      }
    });

    this.closeBtnEl?.addEventListener("click", () => this.close());

    document.addEventListener("keydown", this.handleKeydown);

    const provablyLink = document.querySelector(
      ".game-rules-provably-link"
    ) as HTMLButtonElement | null;
    if (provablyLink) {
      provablyLink.addEventListener("click", (e: MouseEvent) => {
        e.preventDefault();
        this.provablyFairPopup.open();
      });
    }

    if (this.backdropEl) {
        const bodyEl = this.backdropEl.querySelector(".game-rules-body") as HTMLElement;
        if (bodyEl) {
            this.enableDragScroll(bodyEl);
        }
    }

    this.mounted = true;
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
    if (!this.mounted) {
      this.mount();
    }

    if (this.backdropEl) {
      this.backdropEl.classList.remove("hide");
      document.body.style.overflow = "hidden";
    }
  }

  close() {
    if (this.backdropEl) {
      this.backdropEl.remove();
      this.backdropEl = null;
      this.mounted = false;
      document.body.style.overflow = "";
    }
  }

  private template(): string {
    return `
      <div
        id="game-rules-backdrop"
        class="game-rules-backdrop hide"
      >
        <div
          class="game-rules-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Game rules"
        >
          <div class="game-rules-header">
            <span class="game-rules-header-title">
              ${getTranslatedText("Game Rules")}
            </span>
            <button
              id="game-rules-close-btn"
              class="game-rules-close"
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

          <div class="game-rules-body">
            <div class="game-rules-section">
              <p class="game-rules-text">
                ${getTranslatedText("Galaxy Grab is a new generation of iGaming entertainment. You can win many times more, in seconds. Galaxy Grab is built on a provably fair system, which is the real guarantee of honesty in the gambling industry.")}
              </p>
              <button class="game-rules-provably-link" type="button">
                ${getTranslatedText("Read more about provably fair system")}
              </button>
            </div>

            <div class="game-rules-section">
              <div class="game-rules-section-title">
                ${getTranslatedText("How To Play?")}
              </div>

              <div class="game-rules-steps-row">
                <div class="game-rules-step-card">
                  <div class="game-rules-step-number">01</div>
                  <div class="game-rules-step-image">
                    <img class="game-rules-step-image-placeholder" src="./assets/icons/bet01.webp" alt="IMAGE 1">
                  </div>
                  <div class="game-rules-step-caption">
                    <span class="game-rules-step-caption-strong">${getTranslatedText("BET")}</span> ${getTranslatedText("before the spaceship takes-off.")}
                  </div>
                </div>

                <div class="game-rules-step-card">
                  <div class="game-rules-step-number">02</div>
                  <div class="game-rules-step-image">
                    <img class="game-rules-step-image-placeholder" src="./assets/icons/mult021.webp" alt="IMAGE 2">
                  </div>
                  <div class="game-rules-step-caption">
                    <span class="game-rules-step-caption-strong">${getTranslatedText("WATCH")}</span> ${getTranslatedText("as your lucky space-ship takes off and your winnings increase.")}
                  </div>
                </div>

                <div class="game-rules-step-card">
                  <div class="game-rules-step-number">03</div>
                  <div class="game-rules-step-image">
                    <img class="game-rules-step-image-placeholder" src="./assets/icons/cashout03.webp" alt="IMAGE 3">
                  </div>
                  <div class="game-rules-step-caption">
                    <span class="game-rules-step-caption-strong">${getTranslatedText("CASH OUT")}</span> ${getTranslatedText("before the space-ship crashes and win X times more.")}
                  </div>
                </div>
              </div>

              <p class="game-rules-text">
                ${getTranslatedText("But remember, if you did not cash out before the lucky space-ship disappears, your bet will be lost. Galaxy Grab is pure excitement. Risk and win. It is all in your hands.")}
              </p>
            </div>

            <div class="game-rules-section">
              <div class="game-rules-subtitle">
                ${getTranslatedText("More details")}
              </div>
              <ul class="game-rules-list">
                <li>${getTranslatedText("The win multiplier starts at 1x and grows more and more as the lucky space-ship flies.")}</li>
                <li>${getTranslatedText("Your winnings are calculated at the multiplier at which you cashed out, multiplied by your bet.")}</li>
                <li>${getTranslatedText("Before the start of each round, the provably fair random number generator creates the multiplier at which the space-ship will crash.")}</li>
              </ul>
            </div>

            <div class="game-rules-section">
              <div class="game-rules-section-title">
                ${getTranslatedText("Game Functions")}
              </div>

              <div class="game-rules-subtitle">
                ${getTranslatedText("Bet & Cash Out")}
              </div>
              <ul class="game-rules-list">
                <li>${getTranslatedText("Select an amount and press the Bet button to place a bet.")}</li>
                <li>${getTranslatedText("You can cancel the bet if the round has not yet started.")}</li>
                <li>${getTranslatedText("Adjust the bet size using the plus and minus buttons or enter a value manually.")}</li>
                <li>${getTranslatedText("You can make two bets simultaneously by adding a second bet panel.")}</li>
                <li>${getTranslatedText("Press the Cash Out button to take your winnings at the current multiplier.")}</li>
                <li>${getTranslatedText("Your bet is lost if you did not cash out before the plane flies away.")}</li>
              </ul>

              <div class="game-rules-subtitle">
                ${getTranslatedText("Auto Play & Auto Cash Out")}
              </div>
              <ul class="game-rules-list">
                <li>${getTranslatedText("Select the bet size you want to play with before enabling auto play.")}</li>
                <li>${getTranslatedText("Auto play places bets automatically each round according to your settings.")}</li>
                <li>${getTranslatedText("Auto cash out automatically cashes out when the multiplier reaches your chosen value.")}</li>
              </ul>

              <div class="game-rules-subtitle">
                ${getTranslatedText("Live Bets & Statistics")}
              </div>
              <ul class="game-rules-list">
                <li>${getTranslatedText("The live bets panel shows all bets placed in the current round.")}</li>
                <li>${getTranslatedText("The top panel shows game statistics such as biggest wins and multipliers.")}</li>
              </ul>

              <div class="game-rules-subtitle">
                ${getTranslatedText("Randomisation")}
              </div>
              <ul class="game-rules-list">
                <li>${getTranslatedText("The multiplier for each round is generated by a provably fair algorithm and is completely transparent.")}</li>
                <li>${getTranslatedText("You can check and modify provably fair settings from the game menu.")}</li>
              </ul>

              <div class="game-rules-subtitle">
                ${getTranslatedText("Game Menu")}
              </div>
              <ul class="game-rules-list">
                <li>${getTranslatedText("Use the menu button to access settings and additional information.")}</li>
                <li>${getTranslatedText("Toggle sound, music, and animations on or off.")}</li>
                <li>${getTranslatedText("Open My Bet History to review your previous bets.")}</li>  
                <li>${getTranslatedText("Open Game Rules to read detailed rules of the game.")}</li>
              </ul>

              <div class="game-rules-subtitle">
                ${getTranslatedText("Other")}
              </div>
              <ul class="game-rules-list">
                <li>${getTranslatedText("If the internet connection is interrupted when the bet is active, the game will attempt to settle according to the current multiplier.")}</li>
                <li>${getTranslatedText("In the event of a malfunction of the game hardware or software, all affected bets and payouts are void.")}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
