import { ProvablyFairPopup } from "./provablyFairPopup";
import { getTranslatedText, initializeTranslation } from "../../../helpers/translationHelper";

// export type SeedPopupPlayer = {
//   label: string;
//   maskedName: string;
//   seed: string;
// };

export type SeedPopupData = {
  roundId: string;
  multiplier: number;
  time: string;
  serverSeed: string;
  clientSeed: string;
  //players: SeedPopupPlayer[];
  //combinedHash: string;
  //hex: string;
  //decimal: string;
  result: string;
};

export class ClientServerSeedPopup {
  private backdropEl: HTMLElement | null = null;
  private closeBtnEl: HTMLElement | null = null;
  private data: SeedPopupData | null = null;
  private provablyFairPopup = new ProvablyFairPopup();

  constructor () {
    initializeTranslation();
  }

  mount() {
    const modalRoot = document.body;
    if (!document.getElementById("client-server-seed-backdrop")) {
      modalRoot.insertAdjacentHTML("beforeend", this.template());
    }
    this.backdropEl = document.getElementById("client-server-seed-backdrop");
    this.closeBtnEl = document.getElementById("client-server-seed-close-btn");

    this.backdropEl?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.backdropEl) this.close();
    });
    this.closeBtnEl?.addEventListener("click", () => this.close());
    document.addEventListener("keydown", (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        this.backdropEl &&
        !this.backdropEl.classList.contains("hide")
      ) {
        this.close();
      }
    });

    const link = document.querySelector(".seed-popup-link");
    link?.addEventListener("click", (e: MouseEvent) => {
      e.preventDefault();
      this.provablyFairPopup.open();
    });
  }

  open(data: SeedPopupData) {
    //console.log("DATA", data)
    if (!this.backdropEl && !document.getElementById("client-server-seed-backdrop")) {
      this.mount();
      this.backdropEl = document.getElementById("client-server-seed-backdrop");
    }
    this.data = data;
    this.renderContent();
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

  private getMultiplierClass(multiplier: number): string {
    if (multiplier >= 2) return "purple";
    return "blue";
  }

  private renderContent() {
    if (!this.data) return;
    const contentArea = document.getElementById("client-server-seed-content");
    if (!contentArea) return;

    // const playersHtml = this.data.players
    //   .map(
    //     (p) => `
    //     <div class="seed-popup-row">
    //       <div class="seed-popup-row-seed">${p.seed}</div>
    //     </div>
    //   `
    //   )
    //   .join("");
    const multiplierValue = Number(this.data.multiplier || 0);
    const multiplierText = `${multiplierValue.toFixed(2)}x`;
    const multiplierClass = this.getMultiplierClass(multiplierValue);

    contentArea.innerHTML = `
      <div class="seed-popup-header-row">
        <div class="seed-popup-round">ROUND ${this.data.roundId}</div>
        <div class="seed-popup-multiplier">
          <span class="bet-history-multiplier ${multiplierClass}">
            ${multiplierText}
          </span>
        </div>
        <div class="seed-popup-time">${this.data.time}</div>
      </div>

      <div class="seed-popup-section">
        <div class="seed-popup-section-title">${getTranslatedText("Server Seed")}:</div>
        <div class="seed-popup-section-subtitle">${getTranslatedText("Generated on our side")}</div>
        <div class="seed-popup-section-value">${this.data.serverSeed}</div>
      </div>

      <div class="seed-popup-section">
        <div class="seed-popup-section-title">${getTranslatedText("Client Seed")}:</div>
        <div class="seed-popup-section-subtitle">${getTranslatedText("Generated on our side")}</div>
        <div class="seed-popup-players">
          ${this.data.clientSeed}
        </div>
      </div>
    `;
  }

  private template(): string {
    return `
      <div id="client-server-seed-backdrop" class="seed-popup-backdrop hide">
        <div class="seed-popup-panel" role="dialog" aria-modal="true" aria-label="Client Server Seeds">
          <div class="seed-popup-header">
            <span class="seed-popup-header-title">
              ${getTranslatedText("Client & Server Seeds")}
            </span>
            <button id="client-server-seed-close-btn" class="seed-popup-close" aria-label="Close">
              <img src="./assets/icons/hamburger-close-icon.svg" style="width: 16px; height: 16px;" alt="Close"/>
            </button>
          </div>
          <div class="seed-popup-inner">
            <div id="client-server-seed-content" class="seed-popup-content"></div>
            <div class="seed-popup-footer-link">
              ${getTranslatedText("For instructions check")} <span class="seed-popup-link">${getTranslatedText("What is Provably Fair")}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
