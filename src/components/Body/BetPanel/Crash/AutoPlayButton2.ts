import { getTranslatedText, initializeTranslation } from "../../../../helpers/translationHelper";
import { SoundService } from "../../../../services/soundService";
export class AutoPlayButton2 {
  private isEnabled: boolean = false;
  private checkboxElement: HTMLInputElement | null = null;
  private betIndex: number;
  private containerElement: HTMLElement | null = null;
  private onStateChangeCallbackTwo:
    | ((isEnabled: boolean, betIndex: number) => void)
    | null = null;
  private isAutoCashoutEnabled: boolean = false;
  private timeoutId: any = null;

  constructor(betIndex: number = 2) {
    this.isEnabled = false;
    this.betIndex = betIndex;
    initializeTranslation();
  }

  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    this.updateButtonState();
  }

  isButtonEnabled(): boolean {
    return this.isEnabled;
  }

  setAutoCashoutEnabled(enabled: boolean): void {
    this.isAutoCashoutEnabled = enabled;
    this.updateToggleAvailability();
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

  private updateToggleAvailability(): void {
    if (this.checkboxElement) {
      this.checkboxElement.disabled = false;
      const labelElement = this.checkboxElement.closest('.auto-play-button-container')?.querySelector('.auto-play-toggle-label') as HTMLElement;
      if (labelElement) {
        labelElement.textContent = this.isEnabled ? getTranslatedText("Stop Auto") : getTranslatedText("Auto Play");
      }
      
      const container = this.checkboxElement.closest('.auto-play-toggle') as HTMLElement;
      if (container) {
        container.style.opacity = "";
        container.style.pointerEvents = "";
      }
    }
  }

  setOnStateChangeTwo(
    callback: (isEnabled: boolean, betIndex: number) => void
  ): void {
    this.onStateChangeCallbackTwo = callback;
  }

  private updateButtonState(): void {
    if (this.checkboxElement) {
      if (this.isEnabled) {
        this.checkboxElement.checked = true;
        this.checkboxElement.setAttribute("data-enabled", "true");
        const container = this.checkboxElement.closest('.auto-play-toggle');
        if (container) {
          container.classList.add("active");
        }
      } else {
        this.checkboxElement.checked = false;
        this.checkboxElement.setAttribute("data-enabled", "false");
        const container = this.checkboxElement.closest('.auto-play-toggle');
        if (container) {
          container.classList.remove("active");
        }
      }
      
      const labelElement = this.checkboxElement.closest('.auto-play-button-container')?.querySelector('.auto-play-toggle-label') as HTMLElement;
      if (labelElement) {
        labelElement.textContent = this.isEnabled ? getTranslatedText("Stop Auto") : getTranslatedText("Auto Play");
      }
    }
  }

  private handleCheckboxChange = (): void => {
    if (this.checkboxElement) {
      SoundService.getInstance().playTabSwitchSound();
      this.isEnabled = this.checkboxElement.checked;
      if (this.onStateChangeCallbackTwo) {
        this.onStateChangeCallbackTwo(this.isEnabled, this.betIndex);
      }
      this.disableButton();
      if (this.timeoutId) {
        clearTimeout(this.timeoutId);
        this.timeoutId = null;
      }
      this.timeoutId = setTimeout(() => {
        this.updateButtonState();
        this.enableButton();
        this.timeoutId = null;
      }, 1500);
    }
  };

  render(): string {
    const labelText = this.isEnabled ? getTranslatedText("Stop Auto") : getTranslatedText("Auto Play");
    return `
      <div class="auto-play-button-container auto-play-button-container-${this.betIndex}">
      <span class="auto-play-toggle-label">${labelText}</span>
        <label class="auto-play-toggle auto-play-toggle-${this.betIndex} ${this.isEnabled ? "active" : ""}">
          <input type="checkbox" class="auto-play-toggle-input auto-play-toggle-input-${this.betIndex}" 
                 data-enabled="${this.isEnabled}"
                 data-bet-index="${this.betIndex}"
                 ${this.isEnabled ? "checked" : ""}>
          <span class="auto-play-toggle-slider"></span>
        </label>
      </div>
    `;
  }

  addEventListeners(): void {
    this.containerElement = document.querySelector(
      `.auto-play-button-container-${this.betIndex}`
    ) as HTMLElement;
    this.checkboxElement = document.querySelector(
      `.auto-play-toggle-input-${this.betIndex}`
    ) as HTMLInputElement;
    if (this.checkboxElement) {
      this.checkboxElement.removeEventListener("change", this.handleCheckboxChange);
      this.checkboxElement.addEventListener("change", this.handleCheckboxChange);
      this.updateToggleAvailability();
    }
  }

  removeEventListeners(): void {
    if (this.checkboxElement) {
      this.checkboxElement.removeEventListener("change", this.handleCheckboxChange);
      this.checkboxElement = null;
    }
    this.containerElement = null;
  }

  destroy(): void {
    this.removeEventListeners();
  }
}
