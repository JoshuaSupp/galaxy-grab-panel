import { getTranslation } from "../../../../helpers/helper";
import { gamePlayComponent } from "../../index";

export class WheelRiskSelector {
  selectedRisk: string = "Low";
  isOpen: boolean = false;
  private onRiskLevelChangeCallback?: (riskLevel: number) => void;
  private containerClickHandler?: (e: Event) => void;
  private documentClickHandler?: (e: MouseEvent) => void;
  private lastSentRiskLevel: number | null = null;
  private isInitialized: boolean = false;
  private container: HTMLElement | null = null;

  constructor() {
    this.selectedRisk = "Low";
    this.isOpen = false;
  }

  public addEventListeners(): void {
    this.initialize();
  }

  public initialize(): void {
    if (this.isInitialized) {
      return;
    }

    this.container = document.querySelector(
      ".wheel-risk-selector"
    ) as HTMLElement;
    if (!this.container) {
      console.warn(
        "[WheelRiskSelector] Container not found during initialization"
      );
      return;
    }

    this.updateUI();
    this.attachAllEventListeners();
    this.isInitialized = true;
    
    setTimeout(() => {
      this.sendInitialRiskLevelToIframe();
    }, 200);
  }

  // Clean up the component state
  public cleanup(): void {
    this.removeEventListeners();
    this.resetLastSentValue();
    this.isInitialized = false;
    this.container = null;
  }

  // Attach all event listeners
  private attachAllEventListeners(): void {
    if (!this.container) return;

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
      const option = target.closest(".wheel-risk-option") as HTMLElement | null;
      if (option) {
        e.stopPropagation();
        const value = option.getAttribute("data-value");
        if (value) {
          this.setSelectedRiskLevel(value);
        }
        return;
      }
    };
    this.container.addEventListener("click", this.containerClickHandler);

    this.documentClickHandler = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const freshContainer = document.querySelector(
        ".wheel-risk-selector"
      ) as HTMLElement | null;
      if (freshContainer && !freshContainer.contains(target)) {
        this.isOpen = false;
        this.updateUI();
      }
    };
    document.addEventListener("click", this.documentClickHandler);
  }

  // Add method to send initial risk level to iframe
  private sendInitialRiskLevelToIframe(): void {
    try {
      const currentAdapter =
        gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && "sendToIframe" in currentAdapter) {
        const riskData = {
          riskLevel: this.getRiskLevel(),
          riskName: this.selectedRisk,
        };
        (currentAdapter as any).sendToIframe("WHEEL_RISK_UPDATED", riskData);
        this.lastSentRiskLevel = this.getRiskLevel();
      } else {
      }
    } catch (error) {
      console.error(
        "[WheelRiskSelector] Error sending initial risk level to iframe:",
        error
      );
    }
  }

  // Add method to send risk level to iframe (only sends when different from last sent value)
  private sendRiskLevelToIframe(riskLevel: number, riskName: string): void {
    if (this.lastSentRiskLevel === riskLevel) {
      return;
    }

    try {
      const currentAdapter =
        gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && "sendToIframe" in currentAdapter) {
        const riskData = {
          riskLevel: riskLevel,
          riskName: riskName,
        };
        (currentAdapter as any).sendToIframe("WHEEL_RISK_UPDATED", riskData);
        this.lastSentRiskLevel = riskLevel;
      } else {
      }
    } catch (error) {
    }
  }

  resetLastSentValue(): void {
    this.lastSentRiskLevel = null;
  }

  setOnRiskLevelChange(callback: (riskLevel: number) => void) {
    this.onRiskLevelChangeCallback = callback;
  }

  setSelectedRiskLevel(segment: string) {
    // Only update if the risk level actually changed
    if (this.selectedRisk !== segment) {
      this.selectedRisk = segment;
      this.isOpen = false;
      this.updateUI();

      // Convert segment to risk level number and trigger callback
      const riskLevel = this.getRiskLevelNumber(segment);
      if (this.onRiskLevelChangeCallback) {
        this.onRiskLevelChangeCallback(riskLevel);
      }

      // Send risk level to iframe only if it's different from last sent value
      this.sendRiskLevelToIframe(riskLevel, segment);
    }
  }

  private getRiskLevelNumber(segment: string): number {
    const riskLevels: { [key: string]: number } = {
      Low: 1,
      Medium: 2,
      Hard: 3,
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
      3: "Hard",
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
    const container = document.querySelector(".wheel-risk-selector");
    const selectedText = container?.querySelector(".wheel-risk-selected");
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
    const container = document.querySelector(
      ".wheel-risk-selector"
    ) as HTMLElement | null;
    if (container && this.containerClickHandler) {
      container.removeEventListener("click", this.containerClickHandler);
    }
    if (this.documentClickHandler) {
      document.removeEventListener("click", this.documentClickHandler);
    }
    this.containerClickHandler = undefined;
    this.documentClickHandler = undefined;
  }

  render() {
    return `
                <div class="segment-label">
                    <span>${getTranslation("Difficulty")}</span>
                </div>
                <div class="wheel-risk-selector">
                    <div class="dropdown-trigger">
                        <div class="dropdown-text">
                            <div class="dropdown-state-layer">
                                <div class="dropdown-text-content">
                                    <div class="dropdown-text-container">
                                        <text class="wheel-risk-selected">${getTranslation(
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
                        <div class="wheel-risk-option" data-value="Low">${getTranslation(
                          "Low"
                        )}</div>
                        <div class="wheel-risk-option" data-value="Medium">${getTranslation(
                          "Medium"
                        )}</div>
                        <div class="wheel-risk-option" data-value="Hard">${getTranslation(
                          "Hard"
                        )}</div>
                    </div>
                </div>
        `;
  }
}
