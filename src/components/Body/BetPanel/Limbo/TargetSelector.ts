import { storeClass } from "../../../../classes/GamePlay";
import { gameSDKV2 } from "../../../../websocket";

export class TargetSelector {
  private container: HTMLElement;
  private slider: HTMLInputElement;
  private display: HTMLElement;
  private minTarget: number = 1.01;
  private maxTarget: number = 999.99;
  private currentTarget: number = 1.01; 
  private onTargetChangeCallback?: (target: number) => void;
  limboService: any;
  private autoPlaySubscription: any;

  constructor(initialTarget?: number) {
    this.currentTarget = initialTarget || this.minTarget;
    this.loadConfigFromStore();
    this.render();
    this.limboService = gameSDKV2;
    this.subscribeToAutoPlayResults();
  }

  private loadConfigFromStore(): void {
    const config = storeClass.getConfig();
    const gameSpecificConfig = config?.gameSpecificConfig || {};
    this.minTarget = gameSpecificConfig.minTarget || 1.01;
    this.maxTarget = gameSpecificConfig.maxTarget || 999.99;
  }

  render(): string {
    const html = `<div class="target-selector-container-limbo">
        <div class="target-section-limbo">
            <span class="target-label">Target</span>
            <div class="target-value-wrapper">
                <input type="text" class="target-value selected-multiplier" value="${this.formatTargetValue(this.currentTarget)}" /><span class="multiplier-value">x</span>
            </div>
        </div>
        <div class="chances-section">
            <span class="chances-label">Chances</span>
            <div class="chances-value-wrapper">
                <span class="chances-value">${this.calculateChances(this.currentTarget)}%</span>
            </div>
        </div>
        <div class="target-arrows">
            <div class="target-arrow-up">
                <img src="./assets/icons/arrowup.svg" alt="Arrow Up" width="14" height="13" />
            </div>
            <div class="target-arrow-down">
                <img src="./assets/icons/arrowdown.svg" alt="Arrow Down" width="14" height="10" />
            </div>
        </div>
    </div>`;
    return html;
  }

  private adjustMultiplierPosition(): void {
    const targetInput = document.querySelector('.target-value') as HTMLInputElement;
    const multiplierSpan = document.querySelector('.multiplier-value') as HTMLSpanElement;
    if (!targetInput || !multiplierSpan) return;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) return;
    const computedStyle = window.getComputedStyle(targetInput);
    context.font = `${computedStyle.fontWeight} ${computedStyle.fontSize} ${computedStyle.fontFamily}`;
    const textWidth = context.measureText(targetInput.value).width;
    const padding = 4;
    multiplierSpan.style.position = 'absolute';
    multiplierSpan.style.left = `${textWidth + padding}px`;
    multiplierSpan.style.top = '0';
    const wrapper = document.querySelector('.target-value-wrapper') as HTMLElement;
    if (wrapper) {
      wrapper.style.position = 'relative';
    }
  }
  
  addEventListeners(): void {
    const arrowUp = document.querySelector('.target-arrow-up');
    const arrowDown = document.querySelector('.target-arrow-down');
    const targetInput = document.querySelector('.target-value') as HTMLInputElement;
    
    if (arrowUp) {
      arrowUp.addEventListener('click', () => {
        this.increaseTarget();
      });
    }
    
    if (arrowDown) {
      arrowDown.addEventListener('click', () => {
        this.decreaseTarget();
      });
    }
  
    // Add input event listeners for typing functionality
    if (targetInput) {
      // Handle input changes
      targetInput.addEventListener('input', (e) => {
        this.handleInputChange(e.target as HTMLInputElement);
        this.adjustMultiplierPosition();
      });
  
      // Handle Enter key press
      targetInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.validateAndSetTarget(targetInput);
          targetInput.blur(); // Remove focus
        }
      });
  
      // Handle focus loss (blur)
      targetInput.addEventListener('blur', () => {
        this.validateAndSetTarget(targetInput);
      });
  
      // Prevent non-numeric input (allow digits, decimal point, backspace, delete)
      targetInput.addEventListener('keydown', (e) => {
        const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
        const isNumber = /[0-9]/.test(e.key);
        const isDecimal = e.key === '.' && !targetInput.value.includes('.');
        
        if (!allowedKeys.includes(e.key) && !isNumber && !isDecimal) {
          e.preventDefault();
        }
      });
      setTimeout(() => this.adjustMultiplierPosition(), 0);
    }
  }

  private handleInputChange(input: HTMLInputElement): void {
    const value = input.value;
    
    if (value === '') {
      return;
    }
    
    const allZerosPattern = /^0+$/; 
    const zeroWithDecimalPattern = /^0+\.0*$/; 
    
    if (allZerosPattern.test(value) || zeroWithDecimalPattern.test(value)) {
      const minTargetStr = this.minTarget.toFixed(2);
      input.value = minTargetStr;
      this.currentTarget = this.minTarget;
      if (this.onTargetChangeCallback) {
        this.onTargetChangeCallback(this.currentTarget);
      }
      return;
    }
    
    const cleanValue = value.replace(/[^0-9.]/g, '');
    const parts = cleanValue.split('.');
    
    let processedValue = cleanValue;
    if (parts.length > 2) {
      processedValue = parts[0] + '.' + parts.slice(1).join('');
    }
    if (parts.length === 2 && parts[1].length > 2) {
      processedValue = parts[0] + '.' + parts[1].substring(0, 2);
    }
    
    const numericValue = parseFloat(processedValue);
    if (!isNaN(numericValue)) {
      if (numericValue > 999.99) {
        processedValue = '999.99';
        this.currentTarget = 999.99;
        if (this.onTargetChangeCallback) {
          this.onTargetChangeCallback(this.currentTarget);
        }
      } else if (numericValue === 999.99 && processedValue.length > 7) {
        processedValue = '999.99';
      }
    }
    if (processedValue.startsWith('999.99') && processedValue.length > 7) {
      processedValue = '999.99';
    }
    
    input.value = processedValue;
  }

  private validateAndSetTarget(input: HTMLInputElement): void {
    const value = parseFloat(input.value);
    
    if (isNaN(value) || value < this.minTarget || value > 999.99) {
      // Reset to current valid value if invalid
      input.value = this.formatTargetValue(this.currentTarget);
      return;
    }
    
    // Round to 2 decimal places and set the target
    const roundedValue = Math.round(value * 100) / 100;
    const clampedValue = Math.max(this.minTarget, Math.min(999.99, roundedValue));
    
    this.setTarget(clampedValue);
    input.value = this.formatTargetValue(clampedValue);
    
    if (this.onTargetChangeCallback) {
      this.onTargetChangeCallback(this.currentTarget);
    }
    
    this.updateDisplay();
  }

  private updateDisplay(): void {
    // Update the target value display
    const targetValueElement = document.querySelector('.target-value') as HTMLInputElement;
    if (targetValueElement) {
      targetValueElement.value = this.formatTargetValue(this.currentTarget);
    }
    
    // Update the chances display
    const chancesValueElement = document.querySelector('.chances-value');
    if (chancesValueElement) {
      chancesValueElement.textContent = this.calculateChances(this.currentTarget) + '%';
    }
    this.adjustMultiplierPosition();
  }

  private formatTargetValue(target: number): string {
    return target.toFixed(2);
  }

  private calculateChances(target: number): string {
    const chances = (1 / target) * 100;
    return chances.toFixed(1);
  }

  private formatTarget(target: number): string {
    if (target >= 1000) {
      return `${(target / 1000).toFixed(1)}k`;
    }
    return target.toFixed(2) + "x";
  }

  private increaseTarget(): void {
    // Increase by 0.01 for more precise control
    const newTarget = Math.min(this.currentTarget + 0.01, this.maxTarget);
    this.setTarget(parseFloat(newTarget.toFixed(2)));
    if (this.onTargetChangeCallback) {
      this.onTargetChangeCallback(this.currentTarget);
    }
    this.updateDisplay();
  }

  private decreaseTarget(): void {
    // Decrease by 0.01 for more precise control
    const newTarget = Math.max(this.currentTarget - 0.01, this.minTarget);
    this.setTarget(parseFloat(newTarget.toFixed(2)));
    if (this.onTargetChangeCallback) {
      this.onTargetChangeCallback(this.currentTarget);
    }
    this.updateDisplay();
  }

  getTarget(): number {
    return this.currentTarget;
  }

  setTarget(target: number): void {
    this.currentTarget = Math.max(
      this.minTarget,
      Math.min(this.maxTarget, target)
    );
    if (this.slider) {
      this.slider.value = this.currentTarget.toString();
    }
    if (this.display) {
      this.display.textContent = this.formatTarget(this.currentTarget);
    }
  }

  setOnTargetChange(callback: (target: number) => void): void {
    this.onTargetChangeCallback = callback;
  }

  getElement(): HTMLElement {
    return this.container;
  }

  private subscribeToAutoPlayResults(): void {
    if (this.limboService && this.limboService.onAutoPlayResults) {
      this.autoPlaySubscription = this.limboService.onAutoPlayResults().subscribe((data: any) => {
        if (data && data.autoGeneratedMultiplier) {
          this.updateTargetFromAutoPlay(data.autoGeneratedMultiplier);
        }
      });
    }
  }

  private updateTargetFromAutoPlay(autoGeneratedMultiplier: number): void {
    const validMultiplier = Math.max(this.minTarget, Math.min(this.maxTarget, autoGeneratedMultiplier));
    this.setTarget(validMultiplier);
    const targetInput = document.querySelector('.target-value.selected-multiplier') as HTMLInputElement;
    if (targetInput) {
      targetInput.value = this.formatTargetValue(validMultiplier);
      this.adjustMultiplierPosition();
    }
    this.updateDisplay();
    if (this.onTargetChangeCallback) {
      this.onTargetChangeCallback(this.currentTarget);
    }
  }

  destroy(): void {
    if (this.autoPlaySubscription) {
      this.autoPlaySubscription.unsubscribe();
      this.autoPlaySubscription = null;
    }
    
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}
