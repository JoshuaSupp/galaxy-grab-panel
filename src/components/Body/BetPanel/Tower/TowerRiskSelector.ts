import { getTranslation } from "../../../../helpers/helper";
import { TowerGameAdapter } from "../../GamePlay/Adapters/TowerGameAdapter";
import { storeClass } from "../../../../classes/GamePlay";

export class TowerRiskSelector {
  selectedRisk: string = "Easy";
  isOpen: boolean = false;
  private onRiskLevelChangeCallback?: (riskLevel: number) => void;
  private containerClickHandler?: (e: Event) => void;
  private documentClickHandler?: (e: MouseEvent) => void;
  private towerGameAdapter: TowerGameAdapter;
  private isInitialized: boolean = false;
  private isDisabled: boolean = false;
  private currentButtonState: string = "place_bet";

  constructor() {
    this.selectedRisk = "Easy";
    this.isOpen = false;
    this.towerGameAdapter = TowerGameAdapter.getInstance();
    this.initializeDefaultDifficulty();
    this.setupButtonStateListener();
  }

  /**
   * Initialize and send the default difficulty to iframe
   */
  private async initializeDefaultDifficulty(): Promise<void> {
    let retries = 0;
    const maxRetries = 20;
    while (
      !this.towerGameAdapter.isAdapterInitialized() &&
      retries < maxRetries
    ) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      retries++;
    }
    if (this.towerGameAdapter.isAdapterInitialized()) {
      const defaultRiskLevel = this.getRiskLevelNumber(this.selectedRisk);
      this.towerGameAdapter.sendDifficultyToIframe({
        difficulty: this.selectedRisk,
        riskLevel: defaultRiskLevel,
      });
      this.isInitialized = true;
    } else {
      console.warn(
        "[TowerRiskSelector] Failed to initialize - adapter not ready after retries"
      );
    }
  }

  /**
   * Setup listener for button state changes from BetButtons
   */
  private setupButtonStateListener(): void {    
    if (storeClass) {      
      storeClass.onButtonStateChange((buttonState: any) => {        
        if (buttonState && buttonState.state) {
          this.currentButtonState = buttonState.state;
          this.handleButtonStateChange(buttonState.state);
        } else {
          console.warn('[TowerRiskSelector] Invalid button state received:', buttonState);
        }
      });
      const currentState = storeClass.getButtonState();      
      if (currentState && currentState.state) {
        this.currentButtonState = currentState.state;
        this.handleButtonStateChange(currentState.state);
      }
    } else {
      console.error('[TowerRiskSelector] storeClass not available!');
    }
  }

  /**
   * Handle button state changes and enable/disable selector accordingly
   */
  private handleButtonStateChange(buttonState: string): void {
    const disablingStates = [
      "cancel", 
      "cashout",
      "you_won", 
      "you_lost", 
    ];

    const shouldDisable = disablingStates.includes(buttonState);
    if (this.isDisabled !== shouldDisable) {
      this.isDisabled = shouldDisable;
      this.updateUI();
      if (this.isDisabled && this.isOpen) {
        this.isOpen = false;
        this.updateUI();
      }
    } else {
    }
  }

  /**
   * Check if the selector is currently disabled
   */
  public isCurrentlyDisabled(): boolean {
    return this.isDisabled;
  }

  /**
   * Get current button state
   */
  public getCurrentButtonState(): string {
    return this.currentButtonState;
  }

  /**
   * Public method to manually trigger default difficulty send (if needed)
   */
  public sendDefaultDifficulty(): void {
    if (this.towerGameAdapter.isAdapterInitialized()) {
      const defaultRiskLevel = this.getRiskLevelNumber(this.selectedRisk);
      this.towerGameAdapter.sendDifficultyToIframe({
        difficulty: this.selectedRisk,
        riskLevel: defaultRiskLevel,
      });
    }
  }

  setOnRiskLevelChange(callback: (riskLevel: number) => void) {
    this.onRiskLevelChangeCallback = callback;
  }

  setSelectedRiskLevel(segment: string) {
    if (this.isDisabled) {
      return;
    }

    this.selectedRisk = segment;
    this.isOpen = false;
    this.updateUI();
    const riskLevel = this.getRiskLevelNumber(segment);
    if (this.onRiskLevelChangeCallback) {
      this.onRiskLevelChangeCallback(riskLevel);
    }
    // Send difficulty selection to iframe
    if (this.towerGameAdapter && this.towerGameAdapter.isAdapterInitialized()) {
      this.towerGameAdapter.sendDifficultyToIframe({
        difficulty: segment,
        riskLevel: riskLevel,
      });
    } else {
    }
  }

  private getRiskLevelNumber(segment: string): number {
    const riskLevels: { [key: string]: number } = {
      Easy: 0,
      Medium: 1,
      Hard: 2,
      Extreme: 3,
      Nightmare: 4,
    };
    return riskLevels[segment] || 0;
  }

  getRiskLevel(): number {
    return this.getRiskLevelNumber(this.selectedRisk);
  }

  getRiskLevelName(): string {
    return this.selectedRisk;
  }

  /**
   * Check if the component is properly initialized
   */
  public isComponentInitialized(): boolean {
    return this.isInitialized && this.towerGameAdapter.isAdapterInitialized();
  }

  toggleDropdown() {
    if (this.isDisabled) {
      return;
    }

    this.isOpen = !this.isOpen;
    this.updateUI();
  }

  updateUI() {
    const container = document.querySelector(
      ".segment-dropdown.tower-risk-dropdown"
    ) as HTMLElement;
    const selectedText = container?.querySelector(
      ".dropdown-text-content-text"
    );
    const arrow = container?.querySelector(".dropdown-arrow");
  
    if (selectedText) {
      selectedText.textContent = getTranslation(this.selectedRisk);
    }
  
    if (container) {
      // Handle disabled state styling
      if (this.isDisabled) {
        container.classList.add("disabled");
        container.style.opacity = "0.5";
        container.style.pointerEvents = "none";
        container.style.cursor = "not-allowed";
      } else {
        container.classList.remove("disabled");
        container.style.opacity = "1";
        container.style.pointerEvents = "auto";
        container.style.cursor = "pointer";
      }
  
      // Handle dropdown open/close state
      if (this.isOpen && !this.isDisabled) {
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
      ".segment-dropdown.tower-risk-dropdown"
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

  addEventListeners() {
    const container = document.querySelector(
      ".segment-dropdown.tower-risk-dropdown"
    ) as HTMLElement | null;
    if (!container) return;
    this.removeEventListeners();

    this.containerClickHandler = (e: Event) => {
      if (this.isDisabled) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const target = e.target as HTMLElement;
      if (!target) return;
      const trigger = target.closest(".dropdown-trigger");
      if (trigger) {
        e.stopPropagation();
        this.toggleDropdown();
        return;
      }
      const option = target.closest(".segment-option") as HTMLElement | null;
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
      const freshContainer = document.querySelector(
        ".segment-dropdown.tower-risk-dropdown"
      ) as HTMLElement | null;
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
                    <span>${getTranslation("Difficulty")}</span>
                </div>
                <div class="segment-dropdown tower-risk-dropdown">
                    <div class="dropdown-trigger">
                        <div class="dropdown-text">
                            <div class="dropdown-state-layer">
                                <div class="dropdown-text-content">
                                    <div class="dropdown-text-container">
                                        <text class="dropdown-text-content-text">${getTranslation(
                                          this.selectedRisk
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
                        <div class="segment-option" data-value="Easy">${getTranslation(
                          "Easy"
                        )}</div>
                        <div class="segment-option" data-value="Medium">${getTranslation(
                          "Medium"
                        )}</div>
                        <div class="segment-option" data-value="Hard">${getTranslation(
                          "Hard"
                        )}</div>
                        <div class="segment-option" data-value="Extreme">${getTranslation(
                          "Extreme"
                        )}</div>
                        <div class="segment-option" data-value="Nightmare">${getTranslation(
                          "Nightmare"
                        )}</div>
                    </div>
                </div>
        `;
  }
}
