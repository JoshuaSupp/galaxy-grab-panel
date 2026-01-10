import { ProvablyFairPopup } from "./provablyFairPopup";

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

  private constructor() {}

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

    this.mounted = true;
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
      this.backdropEl.classList.add("hide");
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
              GAME RULES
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
                Aztec Man is a new generation of iGaming entertainment. You can win many times more, in seconds.
                Aztec Man is built on a provably fair system, which is the real guarantee of honesty in the gambling industry.
              </p>
              <button class="game-rules-provably-link" type="button">
                Read more about provably fair system
              </button>
            </div>

            <div class="game-rules-section">
              <div class="game-rules-section-title">
                HOW TO PLAY
              </div>

              <div class="game-rules-steps-row">
                <div class="game-rules-step-card">
                  <div class="game-rules-step-number">01</div>
                  <div class="game-rules-step-image">
                    <img class="game-rules-step-image-placeholder" src="./assets/icons/bet01.png" alt="IMAGE 1">
                  </div>
                  <div class="game-rules-step-caption">
                    <span class="game-rules-step-caption-strong">BET</span> before take-off.
                  </div>
                </div>

                <div class="game-rules-step-card">
                  <div class="game-rules-step-number">02</div>
                  <div class="game-rules-step-image">
                    <img class="game-rules-step-image-placeholder" src="./assets/icons/mult021.png" alt="IMAGE 2">
                  </div>
                  <div class="game-rules-step-caption">
                    <span class="game-rules-step-caption-strong">WATCH</span> as your lucky man takes off and your winnings increase.
                  </div>
                </div>

                <div class="game-rules-step-card">
                  <div class="game-rules-step-number">03</div>
                  <div class="game-rules-step-image">
                    <img class="game-rules-step-image-placeholder" src="./assets/icons/cashout03.png" alt="IMAGE 3">
                  </div>
                  <div class="game-rules-step-caption">
                    <span class="game-rules-step-caption-strong">CASH OUT</span> before the man disappears and win X times more.
                  </div>
                </div>
              </div>

              <p class="game-rules-text">
                But remember, if you did not cash out before the lucky aztec man falls, your bet will be lost.
                Aztec Man is pure excitement. Risk and win. It is all in your hands.
              </p>
            </div>

            <div class="game-rules-section">
              <div class="game-rules-subtitle">
                More details
              </div>
              <ul class="game-rules-list">
                <li>The win multiplier starts at 1x and grows more and more as the lucky aztec man runs.</li>
                <li>Your winnings are calculated at the multiplier at which you cashed out, multiplied by your bet.</li>
                <li>Before the start of each round, the provably fair random number generator creates the multiplier at which the aztec man will fall.</li>
              </ul>
            </div>

            <div class="game-rules-section">
              <div class="game-rules-section-title">
                GAME FUNCTIONS
              </div>

              <div class="game-rules-subtitle">
                Bet & Cash Out
              </div>
              <ul class="game-rules-list">
                <li>Select an amount and press the Bet button to place a bet.</li>
                <li>You can cancel the bet if the round has not yet started.</li>
                <li>Adjust the bet size using the plus and minus buttons or enter a value manually.</li>
                <li>You can make two bets simultaneously by adding a second bet panel.</li>
                <li>Press the Cash Out button to take your winnings at the current multiplier.</li>
                <li>Your bet is lost if you did not cash out before the plane flies away.</li>
              </ul>

              <div class="game-rules-subtitle">
                Auto Play & Auto Cash Out
              </div>
              <ul class="game-rules-list">
                <li>Select the bet size you want to play with before enabling auto play.</li>
                <li>Auto play places bets automatically each round according to your settings.</li>
                <li>Auto cash out automatically cashes out when the multiplier reaches your chosen value.</li>
              </ul>

              <div class="game-rules-subtitle">
                Live Bets & Statistics
              </div>
              <ul class="game-rules-list">
                <li>The live bets panel shows all bets placed in the current round.</li>
                <li>The top panel shows game statistics such as biggest wins and multipliers.</li>
              </ul>

              <div class="game-rules-subtitle">
                Randomisation
              </div>
              <ul class="game-rules-list">
                <li>The multiplier for each round is generated by a provably fair algorithm and is completely transparent.</li>
                <li>You can check and modify provably fair settings from the game menu.</li>
              </ul>

              <div class="game-rules-subtitle">
                Game Menu
              </div>
              <ul class="game-rules-list">
                <li>Use the menu button to access settings and additional information.</li>
                <li>Toggle sound, music, and animations on or off.</li>
                <li>Open My Bet History to review your previous bets.</li>
                <li>Open Game Rules to read detailed rules of the game.</li>
              </ul>

              <div class="game-rules-subtitle">
                Other
              </div>
              <ul class="game-rules-list">
                <li>If the internet connection is interrupted when the bet is active, the game will attempt to settle according to the current multiplier.</li>
                <li>In the event of a malfunction of the game hardware or software, all affected bets and payouts are void.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
