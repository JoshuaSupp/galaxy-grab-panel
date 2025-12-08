import { storeClass } from "../../../../classes/GamePlay";

export class CrashTargetSelector {
  private container: HTMLElement;
  private slider: HTMLInputElement;
  private display: HTMLElement;
  private minTarget: number = 1.01;
  private maxTarget: number = 999.99;
  private currentTarget: number = 3.00; 
  private onTargetChangeCallback?: (target: number) => void;

  constructor() {
    this.render();
  }


  render(): string {
    const html = `<div class="target-selector-container-crash">
        <div class="target-minus-crash">
          <img src="./assets/icons/minusicon.svg" alt="Arrow Up" width="14" height="14" />
        </div>
        <div class="target-selection-crash">
            <span class="target-label">Auto Cashout</span>
            <div class="target-value-wrapper">
                <input type="text" class="target-value selected-multiplier" value="${this.formatTargetValue(this.currentTarget)}" /><span class="multiplier-value">x</span>
            </div>
        </div>
        <div class="target-minus-plus-icons">
            <div class="target-plus-crash">
                <img src="./assets/icons/plusicon.svg" alt="plus" width="14" height="14" />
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
    const padding = 3;
    multiplierSpan.style.position = 'absolute';
    multiplierSpan.style.left = `${textWidth + padding}px`;
    const topPosition = window.innerWidth < 768 ? '2.8px' : '0px';
    const marginLeft = window.innerWidth < 768 ? '1px' : '2px';
    multiplierSpan.style.top = topPosition;
    multiplierSpan.style.marginLeft = marginLeft;
    
    const wrapper = document.querySelector('.target-value-wrapper') as HTMLElement;
    if (wrapper) {
      wrapper.style.position = 'relative';
    }
  }
  
  addEventListeners(): void {
    const arrowUp = document.querySelector('.target-plus-crash');
    const arrowDown = document.querySelector('.target-minus-crash');
    const targetInput = document.querySelector('.target-value') as HTMLInputElement;
    if (arrowUp) {
      arrowUp.replaceWith(arrowUp.cloneNode(true));
      const newArrowUp = document.querySelector('.target-plus-crash');
      newArrowUp?.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.increaseTarget();
      });
    }
    
    if (arrowDown) {
      arrowDown.replaceWith(arrowDown.cloneNode(true));
      const newArrowDown = document.querySelector('.target-minus-crash');
      newArrowDown?.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.decreaseTarget();
      });
    }
    if (targetInput) {
      targetInput.addEventListener('input', (e) => {
        this.handleInputChange(e.target as HTMLInputElement);
        this.adjustMultiplierPosition();
      });
      targetInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.validateAndSetTarget(targetInput);
          targetInput.blur(); 
        }
      });
      targetInput.addEventListener('blur', () => {
        this.validateAndSetTarget(targetInput);
      });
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
    
    // Allow empty input (user can clear the textbox)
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
      } else if (numericValue === 999.99 && processedValue.length > 6) {
        processedValue = '999.99';
      }
    }
    if (processedValue.startsWith('999.99') && processedValue.length > 6) {
      processedValue = '999.99';
    }
    
    input.value = processedValue;
  }

  private validateAndSetTarget(input: HTMLInputElement): void {
    const value = parseFloat(input.value);
    if (isNaN(value) || value < this.minTarget || value > 999.99) {
      input.value = this.formatTargetValue(this.currentTarget);
      return;
    }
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
    const targetValueElement = document.querySelector('.target-value') as HTMLInputElement;
    if (targetValueElement) {
      targetValueElement.value = this.formatTargetValue(this.currentTarget);
    }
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

  /**
   * Calculate the appropriate increment step based on current target value
   * - From 1.01 to 1.10: increase by 0.01 per step
   * - From 1.10 to below 2.00: increase by 0.10 per step  
   * - From 2.00 to below 10.00: increase by 1.00 per step
   * - From 10.00 to below 100.00: increase by 10.00 per step
   * - From 100.00 to below 999.99: increase by 100.00 per step
   */
  private getIncrementStep(currentValue: number): number {
    if (currentValue >= 1.01 && currentValue < 1.10) {
      return 0.01;
    } else if (currentValue >= 1.10 && currentValue < 2.00) {
      return 0.10;
    } else if (currentValue >= 2.00 && currentValue < 10.00) {
      return 1.00;
    } else if (currentValue >= 10.00 && currentValue < 100.00) {
      return 10.00;
    } else if (currentValue >= 100.00 && currentValue < 999.99) {
      return 100.00;
    } else {
      return 0.01; // fallback
    }
  }

  /**
   * Calculate the appropriate decrement step based on current target value
   */
  private getDecrementStep(currentValue: number): number {
    if (currentValue > 1.01 && currentValue <= 1.10) {
      return 0.01;
    } else if (currentValue > 1.10 && currentValue <= 2.00) {
      return 0.10;
    } else if (currentValue > 2.00 && currentValue < 10.00) {
      return 1.00;
    } else if (currentValue >= 10.00 && currentValue < 100.00) {
      return 10.00;
    } else if (currentValue >= 100.00 && currentValue <= 999.99) {
      return 100.00;
    } else {
      return 0.01; // fallback
    }
  }

  private increaseTarget(): void {
    const incrementStep = this.getIncrementStep(this.currentTarget);
    let newTarget = this.currentTarget + incrementStep;
    
    if(this.currentTarget < 1.10 && newTarget >= 1.10) {
      newTarget = 1.10; 
    } else if (this.currentTarget < 2.00 && newTarget >= 2.00) {
      newTarget = 2.00; 
    } else if (this.currentTarget < 10.00 && newTarget >= 10.00) {
      newTarget = 10.00;
    } else if (this.currentTarget < 100.00 && newTarget >= 100.00) {
      newTarget = 100.00; 
    }
    newTarget = Math.min(newTarget, this.maxTarget);
    if (newTarget < 2.00) {
      newTarget = Math.round(newTarget * 100) / 100;
    } else if (newTarget < 10.00) {
      newTarget = Math.round(newTarget);
    } else {
      newTarget = Math.round(newTarget);
    } 
    this.setTarget(newTarget);
    if (this.onTargetChangeCallback) {
      this.onTargetChangeCallback(this.currentTarget);
    }
    this.updateDisplay();
  }

  private decreaseTarget(): void {
    const decrementStep = this.getDecrementStep(this.currentTarget);
    let newTarget = this.currentTarget - decrementStep;
    if (this.currentTarget > 100.00 && newTarget < 100.00) {
      newTarget = 90.00; 
    } else if (this.currentTarget > 10.00 && newTarget < 10.00) {
      newTarget = 9.00; 
    } else if (this.currentTarget > 2.00 && newTarget < 2.00) {
      newTarget = 1.90; 
    } else if (this.currentTarget > 1.10 && newTarget < 1.10) {
      newTarget = 1.09; 
    }
    newTarget = Math.max(newTarget, this.minTarget);
    if (newTarget < 2.00) {
      newTarget = Math.round(newTarget * 100) / 100;
    } else if (newTarget < 10.00) {
      newTarget = Math.round(newTarget);
    } else {
      newTarget = Math.round(newTarget);
    }  
    this.setTarget(newTarget);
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

  destroy(): void {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}
