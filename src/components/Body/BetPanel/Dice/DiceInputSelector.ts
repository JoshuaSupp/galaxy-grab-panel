import { gamePlayComponent } from "../../index"; // Add this import

export class DiceInputSelector {
  private container: HTMLElement | null = null;
  private rollMode: 'over' | 'under' = 'over';
  private onValuesChange?: (values: { multiplier: string; roll: string; winChance: string; rollMode: 'over' | 'under' }) => void;
  private isUpdating: boolean = false;
  private isInitialized: boolean = false; 
  private lastSentValues: { multiplier: string; roll: string; winChance: string; rollMode: 'over' | 'under' } | null = null; 

  constructor() {
  }

  public initialize(): void {
    if (this.isInitialized) {
      return;
    }
    this.container = document.querySelector('.dice-input-selector');
    if (this.container) {
      this.updateToggleButton();
      this.initializeDefaults();
      this.attachAllEventListeners();
      this.isInitialized = true;
      setTimeout(() => {
        this.sendInitialValuesToIframe();
      }, 200);
    } else {
      console.error('[DiceInputSelector] Container not found during initialization');
    }
  }

  private sendInitialValuesToIframe(): void {
    try {
      const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && 'sendToIframe' in currentAdapter) {
        const values = this.getValues();
        const diceData = {
          multiplier: values.multiplier,
          roll: values.roll,
          winChance: values.winChance,
          rollMode: values.rollMode
        };
        (currentAdapter as any).sendToIframe('DICE_VALUES_UPDATED', diceData);
        this.lastSentValues = { ...diceData };
      } else {
        console.warn('[DiceInputSelector] No current game adapter available or sendToIframe method not found');
      }
    } catch (error) {
      console.error('[DiceInputSelector] Error sending initial dice values to iframe:', error);
    }
  }

  // Add method to send dice values to iframe (only sends when different from last sent values)
  private sendDiceValuesToIframe(values: { multiplier: string; roll: string; winChance: string; rollMode: 'over' | 'under' }): void {
    // Only send if the values are different from the last sent values
    if (this.lastSentValues && 
        this.lastSentValues.multiplier === values.multiplier &&
        this.lastSentValues.roll === values.roll &&
        this.lastSentValues.winChance === values.winChance &&
        this.lastSentValues.rollMode === values.rollMode) {
      return;
    }
    
    try {
      const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && 'sendToIframe' in currentAdapter) {
        const diceData = {
          multiplier: values.multiplier,
          roll: values.roll,
          winChance: values.winChance,
          rollMode: values.rollMode
        };
        (currentAdapter as any).sendToIframe('DICE_VALUES_UPDATED', diceData);
        this.lastSentValues = { ...diceData };
      } else {
        console.warn('[DiceInputSelector] No current game adapter available or sendToIframe method not found');
      }
    } catch (error) {
      console.error('[DiceInputSelector] Error sending dice values to iframe:', error);
    }
  }

  resetLastSentValues(): void {
    this.lastSentValues = null;
  }

  private attachAllEventListeners(): void {
    if (!this.container) return;
    
    const rollInput = this.container.querySelector('#dice-roll') as HTMLInputElement;
    const multiplierInput = this.container.querySelector('#dice-multiplier') as HTMLInputElement;
    const winChanceInput = this.container.querySelector('#dice-win-chance') as HTMLInputElement;
    
    // Attach input listeners
    if (rollInput) {
      rollInput.addEventListener('input', async () => {
        await this.updateCalculationsFromRoll();
      });
      rollInput.addEventListener('change', async () => {
        await this.updateCalculationsFromRoll();
      });
    }
    
    if (winChanceInput) {
      winChanceInput.addEventListener('input', async () => {
        await this.updateCalculationsFromWinChance();
      });
      winChanceInput.addEventListener('change', async () => {
        await this.updateCalculationsFromWinChance();
      });
    }
    
    if (multiplierInput) {
      multiplierInput.addEventListener('input', () => this.handleInputChange());
      multiplierInput.addEventListener('change', () => this.handleInputChange());
    }
    
    // Attach toggle button listener
    const toggleButton = this.container.querySelector('.roll-toggle-button') as HTMLButtonElement;
    if (toggleButton) {
      toggleButton.addEventListener('click', async (e) => {
        e.preventDefault();
        await this.toggleRollMode();
      });
    } else {
      console.error('[DiceInputSelector] Toggle button not found!');
    }
  }


  addEventListeners() {
    this.initialize();
  }


  public cleanup(): void {
    this.isInitialized = false;
    this.container = null;
    this.lastSentValues = null; 
  }

  private async initializeDefaults() {  
    setTimeout(async () => {
      if (this.container) {
        const rollInput = this.container.querySelector('#dice-roll') as HTMLInputElement;
        const multiplierInput = this.container.querySelector('#dice-multiplier') as HTMLInputElement;
        const winChanceInput = this.container.querySelector('#dice-win-chance') as HTMLInputElement;
        if (rollInput && !rollInput.value) {
          rollInput.value = '50';
        }
        if (winChanceInput && !winChanceInput.value) {
          winChanceInput.value = '49';
        }
        if (multiplierInput && !multiplierInput.value) {
          multiplierInput.value = '2.020';
        }
        await this.updateCalculationsFromRoll();
      }
    }, 100);
  }

  setOnValuesChange(callback: (values: { multiplier: string; roll: string; winChance: string; rollMode: 'over' | 'under' }) => void) {
    this.onValuesChange = callback;
  }

  // Add the multiplier calculation logic
  private async getCurrentMultiplier(rollType: string, targetNumber: number) {
    const winChance = rollType === 'under' ? targetNumber : 100 - targetNumber;
    const rawMultiplier = 99 / winChance;
    const multiplier = Math.floor(rawMultiplier * 1000) / 1000;
    return { multiplier, winChance };
  }

  // Reverse calculation: from win chance to roll target
  private calculateRollFromWinChance(winChance: number, rollType: string): number {
    if (rollType === 'under') {
      return winChance; 
    } else {
      return 100 - winChance; 
    }
  }

  // Validate and constrain roll input based on mode
  private validateRollInput(value: number): number {
    if (this.rollMode === 'over') {
      return Math.max(2, Math.min(98, value));
    } else {
      return Math.max(2, Math.min(98, value));
    }
  }

  // Update calculations when roll value or mode changes
  private async updateCalculationsFromRoll() {
    if (this.isUpdating || !this.container) return;
    this.isUpdating = true;

    try {
      const rollInput = this.container.querySelector('#dice-roll') as HTMLInputElement;
      const multiplierInput = this.container.querySelector('#dice-multiplier') as HTMLInputElement;
      const winChanceInput = this.container.querySelector('#dice-win-chance') as HTMLInputElement;
      
      if (rollInput && multiplierInput && winChanceInput) {
        let targetNumber = parseFloat(rollInput.value);
        
        if (!isNaN(targetNumber)) {
          targetNumber = this.validateRollInput(targetNumber);
          rollInput.value = targetNumber.toString();        
          const { multiplier, winChance } = await this.getCurrentMultiplier(this.rollMode, targetNumber);
          multiplierInput.value = multiplier.toFixed(3);
          winChanceInput.value = Math.round(winChance).toString();
          this.handleInputChange();
        }
      }
    } finally {
      this.isUpdating = false;
    }
  }

  // Update calculations when win chance changes
  private async updateCalculationsFromWinChance() {
    if (this.isUpdating || !this.container) return;
    this.isUpdating = true;

    try {
      const rollInput = this.container.querySelector('#dice-roll') as HTMLInputElement;
      const multiplierInput = this.container.querySelector('#dice-multiplier') as HTMLInputElement;
      const winChanceInput = this.container.querySelector('#dice-win-chance') as HTMLInputElement;
      
      if (rollInput && multiplierInput && winChanceInput) {
        let winChance = parseFloat(winChanceInput.value);
        
        if (!isNaN(winChance)) {
          winChance = Math.max(1, Math.min(98, Math.round(winChance)));
          winChanceInput.value = winChance.toString();
          let rollTarget = this.calculateRollFromWinChance(winChance, this.rollMode);
          rollTarget = this.validateRollInput(rollTarget);
          const rawMultiplier = 99 / winChance;
          const multiplier = Math.floor(rawMultiplier * 1000) / 1000;
          rollInput.value = rollTarget.toString();
          multiplierInput.value = multiplier.toFixed(3);
          this.handleInputChange();
        }
      }
    } finally {
      this.isUpdating = false;
    }
  }

  private handleInputChange() {
    if (this.onValuesChange && this.container && !this.isUpdating) {
      const multiplierInput = this.container.querySelector('#dice-multiplier') as HTMLInputElement;
      const rollInput = this.container.querySelector('#dice-roll') as HTMLInputElement;
      const winChanceInput = this.container.querySelector('#dice-win-chance') as HTMLInputElement;
      if (multiplierInput && rollInput && winChanceInput) {
        const values = {
          multiplier: multiplierInput.value,
          roll: rollInput.value,
          winChance: winChanceInput.value,
          rollMode: this.rollMode
        };
        this.onValuesChange(values);
        this.sendDiceValuesToIframe(values);
      }
    }
  }

  private async toggleRollMode() {
    this.rollMode = this.rollMode === 'over' ? 'under' : 'over';
    this.updateToggleButton();
    await this.updateCalculationsFromRoll();
    const values = this.getValues();
    this.sendDiceValuesToIframe(values);
  }

  private updateToggleButton() {
    this.container = document.querySelector('.dice-input-selector');
    
    if (this.container) {
      const toggleButton = this.container.querySelector('.roll-toggle-button') as HTMLButtonElement;
      const toggleText = this.container.querySelector('.roll-toggle-text') as HTMLSpanElement;
      const rollLabel = this.container.querySelector('label[for="dice-roll"]') as HTMLLabelElement;
      
      if (toggleButton && toggleText) {
        toggleText.textContent = this.rollMode === 'over' ? 'Over' : 'Under';
        toggleButton.className = `roll-toggle-button roll-toggle-${this.rollMode}`;
      } else {
        console.error('[DiceInputSelector] Toggle button or text not found in updateToggleButton');
      }
      if (rollLabel) {
        rollLabel.textContent = this.rollMode === 'over' ? 'Roll Over' : 'Roll Under';
      }
    } else {
      console.error('[DiceInputSelector] Container not found in updateToggleButton');
    }
  }

  getValues() {
    if (this.container) {
      const multiplierInput = this.container.querySelector('#dice-multiplier') as HTMLInputElement;
      const rollInput = this.container.querySelector('#dice-roll') as HTMLInputElement;
      const winChanceInput = this.container.querySelector('#dice-win-chance') as HTMLInputElement;
      return {
        multiplier: multiplierInput?.value || '',
        roll: rollInput?.value || '',
        winChance: winChanceInput?.value || '',
        rollMode: this.rollMode
      };
    }
    return { multiplier: '', roll: '', winChance: '', rollMode: this.rollMode };
  }

  async setValues(values: { multiplier?: string; roll?: string; winChance?: string; rollMode?: 'over' | 'under' }) {
    if (this.container) {
      const multiplierInput = this.container.querySelector('#dice-multiplier') as HTMLInputElement;
      const rollInput = this.container.querySelector('#dice-roll') as HTMLInputElement;
      const winChanceInput = this.container.querySelector('#dice-win-chance') as HTMLInputElement; 
      if (rollInput && values.roll !== undefined) {
        rollInput.value = values.roll;
      }
      if (values.rollMode !== undefined) {
        this.rollMode = values.rollMode;
        this.updateToggleButton();
      }
      if (values.roll !== undefined) {
        await this.updateCalculationsFromRoll();
      } else if (values.winChance !== undefined && winChanceInput) {
        winChanceInput.value = values.winChance;
        await this.updateCalculationsFromWinChance();
      }      
      if (multiplierInput && values.multiplier !== undefined) multiplierInput.value = values.multiplier;
      if (winChanceInput && values.winChance !== undefined) winChanceInput.value = values.winChance;
      const currentValues = this.getValues();
      this.sendDiceValuesToIframe(currentValues);
    }
  }

  async setRollMode(mode: 'over' | 'under') {
    this.rollMode = mode;
    this.updateToggleButton();
    await this.updateCalculationsFromRoll();
    const values = this.getValues();
    this.sendDiceValuesToIframe(values);
  }

  getRollMode(): 'over' | 'under' {
    return this.rollMode;
  }

  render(): string {
    return `
      <div class="dice-input-selector">
        <div class="dice-input-wrapper">
          <div class="dice-input-group">
            <label for="dice-multiplier" class="dice-input-label">Multiplier</label>
            <input 
              type="number" 
              id="dice-multiplier" 
              class="dice-input-field" 
              min="1.01" 
              max="9900"
              step="0.001"
              value="2.020"
              readonly
            />
          </div>
          <div class="dice-input-group">
            <label for="dice-roll" class="dice-input-label">${this.rollMode === 'over' ? 'Roll Over' : 'Roll Under'}</label>
            <input 
              type="number" 
              id="dice-roll" 
              class="dice-input-field" 
              min="2" 
              max="98"
              value="50"
            />
          </div>
          <div class="dice-input-group">
            <label for="dice-win-chance" class="dice-input-label">Win Chance</label>
            <input 
              type="number" 
              id="dice-win-chance" 
              class="dice-input-field" 
              min="1" 
              max="98"
              step="1"
              value="49"
            />
          </div>
          <div class="dice-input-group">
            <label class="dice-input-label">Bet Mode</label>
            <button type="button" class="roll-toggle-button roll-toggle-${this.rollMode}">
              <span class="roll-toggle-text">${this.rollMode === 'over' ? 'Over' : 'Under'}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }
}