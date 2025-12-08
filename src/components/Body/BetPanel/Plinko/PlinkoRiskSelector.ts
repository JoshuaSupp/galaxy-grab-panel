import { getTranslation } from "../../../../helpers/helper";
import { gamePlayComponent } from "../../index"; // Add this import

export class PlinkoRiskSelector {
  selectedRisk: string = "Low";
  isOpen: boolean = false;
  private onRiskLevelChangeCallback?: (riskLevel: number) => void;
  private containerClickHandler?: (e: Event) => void;
  private documentClickHandler?: (e: MouseEvent) => void;
  private lastSentRiskLevel: number | null = null; 
  private isInitialized: boolean = false; 

  constructor() {
    this.selectedRisk = "Low";
    this.isOpen = false;
  }

  // Add initialize method
  public initialize(): void {
    if (this.isInitialized) {
      return;
    }

    this.updateUI();
    this.isInitialized = true;
    
    setTimeout(() => {
      this.sendInitialRiskLevelToIframe();
    }, 200);
  }

  // Add cleanup method
  public cleanup(): void {
    this.resetLastSentValue();
    this.isInitialized = false;
  }

  // Add method to send initial risk level to iframe
  private sendInitialRiskLevelToIframe(): void {
    try {
      const currentAdapter =
        gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && "sendToIframe" in currentAdapter) {
        const riskData = {
          riskLevel: this.getRiskLevel(),
        };
        (currentAdapter as any).sendToIframe(
          "PLINKO_RISK_UPDATED",
          riskData
        );
        this.lastSentRiskLevel = this.getRiskLevel();
      } else {
        console.warn(
          "[PlinkoRiskSelector] No current game adapter available or sendToIframe method not found"
        );
      }
    } catch (error) {
      console.error(
        "[PlinkoRiskSelector] Error sending initial risk level to iframe:",
        error
      );
    }
  }

  // Add method to send risk level changes to iframe
  private sendRiskLevelToIframe(riskLevel: number): void {
    if (this.lastSentRiskLevel === riskLevel) {
      return;
    }

    try {
      const currentAdapter =
        gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && "sendToIframe" in currentAdapter) {
        const riskData = {
          riskLevel: riskLevel,
        };
        (currentAdapter as any).sendToIframe(
          "PLINKO_RISK_UPDATED",
          riskData
        );
        this.lastSentRiskLevel = riskLevel;
      } else {
        console.warn(
          "[PlinkoRiskSelector] No current game adapter available or sendToIframe method not found"
        );
      }
    } catch (error) {
      console.error(
        "[PlinkoRiskSelector] Error sending risk level to iframe:",
        error
      );
    }
  }

  // Add method to reset last sent value
  resetLastSentValue(): void {
    this.lastSentRiskLevel = null;
  }

  setOnRiskLevelChange(callback: (riskLevel: number) => void) {
    this.onRiskLevelChangeCallback = callback;
  }

  setSelectedRiskLevel(segment: string) {
    this.selectedRisk = segment;
    this.isOpen = false;
    this.updateUI();
    
    // Convert segment to risk level number and trigger callback
    const riskLevel = this.getRiskLevelNumber(segment);
    if (this.onRiskLevelChangeCallback) {
      this.onRiskLevelChangeCallback(riskLevel);
    }
    this.sendRiskLevelToIframe(riskLevel);
  }

  private getRiskLevelNumber(segment: string): number {
    const riskLevels: { [key: string]: number } = {
      "Low": 1,
      "Medium": 2,
      "Hard": 3,
    };
    return riskLevels[segment] || 0;
  }

  getRiskLevel(): number {
    return this.getRiskLevelNumber(this.selectedRisk);
  }

  getCurrentRiskLevel(): number {
    return this.getRiskLevel();
  }

  setSelectedRiskLevelByNumber(riskLevel: number) {
    const riskNames: { [key: number]: string } = {
      1: "Low",
      2: "Medium", 
      3: "Hard"
    };
    const riskName = riskNames[riskLevel] || "Low";
    this.setSelectedRiskLevel(riskName);
  }

  getRiskLevelName(): string {
    return this.selectedRisk;
  }

  toggleDropdown() {
    this.isOpen = !this.isOpen;
    this.updateUI();
  }

  updateUI() {
    const container = document.querySelector(".plinko-risk-selector");
    const selectedText = container?.querySelector(".plinko-risk-selected");
    const arrow = container?.querySelector(".dropdown-arrow");

    if (selectedText) {
      selectedText.textContent = getTranslation(this.selectedRisk);
    }

    if (container) {
      if (this.isOpen) {
        container.classList.add("open");
        (arrow as HTMLElement)?.classList.add("rotated");
      } else {
        container.classList.remove("open");
        (arrow as HTMLElement)?.classList.remove("rotated");
      }
    }
  }

  removeEventListeners() {
    const container = document.querySelector(".plinko-risk-selector") as HTMLElement | null;
    if (container && this.containerClickHandler) {
      container.removeEventListener("click", this.containerClickHandler);
    }
    if (this.documentClickHandler) {
      document.removeEventListener("click", this.documentClickHandler);
    }
    this.containerClickHandler = undefined;
    this.documentClickHandler = undefined;
  }

  addEventListeners() {
    this.initialize(); 
    
    const container = document.querySelector(".plinko-risk-selector") as HTMLElement | null;    
    if (!container) return; 
    this.removeEventListeners();
    this.containerClickHandler = (e: Event) => {
      const target = e.target as HTMLElement;
      if (!target) return;
      const trigger = target.closest(".dropdown-trigger");
      if (trigger) {
        e.stopPropagation();
        this.toggleDropdown();
        return;
      }
      const option = target.closest(".plinko-risk-option") as HTMLElement | null;
      if (option) {
        e.stopPropagation();
        const value = option.getAttribute("data-value");
        if (value) {
          this.setSelectedRiskLevel(value);
        }
        return;
      }
    };
    container.addEventListener("click", this.containerClickHandler);
    this.documentClickHandler = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const freshContainer = document.querySelector(".plinko-risk-selector") as HTMLElement | null;
      if (freshContainer && !freshContainer.contains(target)) {
        this.isOpen = false;
        this.updateUI();
      }
    };
    document.addEventListener("click", this.documentClickHandler);
  }

  render() {
    return `
                <div class="segment-label">
                    <span>${getTranslation("Risk")}</span>
                </div>
                <div class="plinko-risk-selector">
                    <div class="dropdown-trigger">
                        <div class="dropdown-text">
                            <div class="dropdown-state-layer">
                                <div class="dropdown-text-content">
                                    <div class="dropdown-text-container">
                                        <text class="plinko-risk-selected">${getTranslation(    
                                          "Low"
                                        )}</text>
                                        <div class="dropdown-arrow">
                                            <text class="dropdown-arrow-text">
                                                <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                                                    <path d="M1 1L6 6L11 1" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                                </svg>
                                            </text>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="dropdown-options">
                        <div class="plinko-risk-option" data-value="Low">${getTranslation(
                          "Low"
                        )}</div>
                        <div class="plinko-risk-option" data-value="Medium">${getTranslation(
                          "Medium"
                        )}</div>
                        <div class="plinko-risk-option" data-value="Hard">${getTranslation( 
                          "Hard"
                        )}</div>
                    </div>
                </div>
        `;
  }
}
