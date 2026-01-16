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

    if (this.backdropEl) {
        const innerEl = this.backdropEl.querySelector(".seed-popup-inner") as HTMLElement;
        if (innerEl) {
            this.enableDragScroll(innerEl);
        }
    }

    const link = document.querySelector(".seed-popup-link");
    link?.addEventListener("click", (e: MouseEvent) => {
      e.preventDefault();
      this.provablyFairPopup.open();
    });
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
      this.backdropEl.remove();
      this.backdropEl = null;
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
