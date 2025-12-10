export class AutoPlayButton2 {
  private isEnabled: boolean = false;
  private buttonElement: HTMLButtonElement | null = null;
  private betIndex: number;
  private containerElement: HTMLElement | null = null;
  private onStateChangeCallbackTwo:
    | ((isEnabled: boolean, betIndex: number) => void)
    | null = null;

  constructor(betIndex: number = 2) {
    this.isEnabled = false;
    this.betIndex = betIndex;
  }

  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    this.updateButtonState();
  }

  isButtonEnabled(): boolean {
    return this.isEnabled;
  }

  disableButton(): void {
    if (this.containerElement) {
      this.containerElement.style.opacity = "0.5";
      this.containerElement.style.pointerEvents = "none";
    }
  }

  enableButton(): void {
    if (this.containerElement) {
      this.containerElement.style.opacity = "";
      this.containerElement.style.pointerEvents = "";
    }
  }

  setOnStateChangeTwo(
    callback: (isEnabled: boolean, betIndex: number) => void
  ): void {
    this.onStateChangeCallbackTwo = callback;
  }

  private updateButtonState(): void {
    if (this.buttonElement) {
      if (this.isEnabled) {
        this.buttonElement.classList.add("active");
        this.buttonElement.setAttribute("data-enabled", "true");
        const textElement = this.buttonElement.querySelector(
          ".auto-play-button-text"
        ) as HTMLElement;
        if (textElement) {
          textElement.textContent = "Stop";
        }
      } else {
        this.buttonElement.classList.remove("active");
        this.buttonElement.setAttribute("data-enabled", "false");
        const textElement = this.buttonElement.querySelector(
          ".auto-play-button-text"
        ) as HTMLElement;
        if (textElement) {
          textElement.textContent = "Auto Play";
        }
      }
    }
  }

  private handleButtonClick = (): void => {
    if (this.buttonElement && !this.buttonElement.disabled) {
      this.isEnabled = !this.isEnabled;
      if (this.onStateChangeCallbackTwo) {
        this.onStateChangeCallbackTwo(this.isEnabled, this.betIndex);
      }
      this.buttonElement.disabled = true;
      this.disableButton();
      setTimeout(() => {
        this.updateButtonState();
        this.buttonElement!.disabled = false;
        this.enableButton();
      }, 500);
    }
  };

  render(): string {
    return `
      <div class="auto-play-button-container auto-play-button-container-${
        this.betIndex
      }">
        <button class="auto-play-button auto-play-button-${this.betIndex} ${
      this.isEnabled ? "active" : ""
    }" 
                data-enabled="${this.isEnabled}"
                data-bet-index="${this.betIndex}"
                type="button">
          <span class="auto-play-button-text">${
            this.isEnabled ? "Stop" : "Auto Play"
          }</span>
        </button>
      </div>
    `;
  }

  addEventListeners(): void {
    this.containerElement = document.querySelector(
      `.auto-play-button-container-${this.betIndex}`
    ) as HTMLElement;
    this.buttonElement = document.querySelector(
      `.auto-play-button-${this.betIndex}`
    ) as HTMLButtonElement;
    if (this.buttonElement) {
      this.buttonElement.removeEventListener("click", this.handleButtonClick);
      this.buttonElement.addEventListener("click", this.handleButtonClick);
    }
  }

  removeEventListeners(): void {
    if (this.buttonElement) {
      this.buttonElement.removeEventListener("click", this.handleButtonClick);
      this.buttonElement = null;
    }
    this.containerElement = null;
  }

  destroy(): void {
    this.removeEventListeners();
  }
}
