import { getTranslation } from '../../../helpers/helper';

export class AutoplayOnWinLoss {
    private onWinMode: 'reset' | 'increase' = 'reset';
    private onLossMode: 'reset' | 'increase' = 'reset';
    private onWinPercentage: number ;
    private onLossPercentage: number;

    render() {
        return `
            ${this.renderOnWinSection()}
            ${this.renderOnLossSection()}
        `;
    }

    private renderOnWinSection() {
        return `
            <div class="on-win-section">
                <text class="on-win-section-container-text">On Win</text>
                <div class="on-win-section-container-h">
                    <div class="on-win-section-container-h-item">
                        <div class="on-win-reset-container ${this.onWinMode === 'reset' ? 'active' : ''}" data-section="on-win" data-action="reset">
                            <text class="reset-text">Reset</text>
                        </div>
                        <div class="on-win-increase-container ${this.onWinMode === 'increase' ? 'active' : ''}" data-section="on-win" data-action="increase">
                            <text class="increase-text">Increase By</text>
                        </div>
                    </div>
                    <div class="percentage-dropdown-states">
                        <div class="percentage-dropdown">
                            <div class="percentage-dropdown-text">
                                <div class="percentage-dropdown-state">
                                    <div class="percentage-dropdown-content">
                                        <div class="percentage-container">
                                            <input type="number" class="percentage-text on-win-percentage" placeholder="0" value="${this.onWinPercentage}">
                                            <div class="percentage-icon">
                                                <img class="percentage-icon" src="./assets/icons/percentage-icon.svg" alt="Flag" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    private renderOnLossSection() {
        return `
            <div class="on-loss-section">
                <text class="on-win-section-container-text">On Loss</text>
                <div class="on-win-section-container-h">
                    <div class="on-win-section-container-h-item">
                        <div class="on-win-reset-container ${this.onLossMode === 'reset' ? 'active' : ''}" data-section="on-loss" data-action="reset">
                            <text class="reset-text">Reset</text>
                        </div>
                        <div class="on-win-increase-container ${this.onLossMode === 'increase' ? 'active' : ''}" data-section="on-loss" data-action="increase">
                            <text class="increase-text">Increase By</text>
                        </div>
                    </div>
                    <div class="percentage-dropdown-states">
                        <div class="percentage-dropdown">
                            <div class="percentage-dropdown-text">
                                <div class="percentage-dropdown-state">
                                    <div class="percentage-dropdown-content">
                                        <div class="percentage-container">
                                            <input type="number" class="percentage-text on-loss-percentage" placeholder="0" value="${this.onLossPercentage}">
                                            <div class="percentage-icon">
                                                <img class="percentage-icon" src="./assets/icons/percentage-icon.svg" alt="Flag" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    addEventListeners() {
        // Add click listeners to Reset and Increase By buttons
        const resetButtons = document.querySelectorAll('[data-action="reset"]');
        const increaseButtons = document.querySelectorAll('[data-action="increase"]');
    
        resetButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const section = (e.currentTarget as HTMLElement).getAttribute('data-section');
                this.handleResetClick(section as 'on-win' | 'on-loss');
            });
        });
    
        increaseButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const section = (e.currentTarget as HTMLElement).getAttribute('data-section');
                this.handleIncreaseClick(section as 'on-win' | 'on-loss');
            });
        });
    
        // Add input listeners for percentage changes with validation
        const onWinInput = document.querySelector('.on-win-percentage') as HTMLInputElement;
        const onLossInput = document.querySelector('.on-loss-percentage') as HTMLInputElement;
    
        // Add validation for On Win percentage input
        if (onWinInput) {
            this.addPercentageValidation(onWinInput, 'on-win');
        }
    
        // Add validation for On Loss percentage input
        if (onLossInput) {
            this.addPercentageValidation(onLossInput, 'on-loss');
        }
    
     
        this.updateInputStates();
    }

    private validatePercentageInput(input: HTMLInputElement) {
        if (!input) return;
        let value = input.value;
        if (value === '') {
            return;
        }
        value = value.replace(/[^0-9.]/g, '');
        const parts = value.split('.');
        if (parts.length > 2) {
            value = parts[0] + '.' + parts.slice(1).join('');
        }
        if (parts.length === 2 && parts[1].length > 2) {
            value = parts[0] + '.' + parts[1].substring(0, 1);
        }
        if (value.length > 1 && value[0] === '0' && value[1] !== '.') {
            value = value.substring(1);
        }    
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
            if (numValue > 100) {
                value = '100';
            }
        }
        if (input.value !== value) {
            input.value = value;
        }
    }

    private addPercentageValidation(input: HTMLInputElement, section: 'on-win' | 'on-loss') {
        input.addEventListener('keydown', (e) => {
            if ([8, 9, 27, 13, 46, 35, 36, 37, 38, 39, 40].indexOf(e.keyCode) !== -1 ||
                (e.keyCode === 65 && e.ctrlKey === true) ||
                (e.keyCode === 67 && e.ctrlKey === true) ||
                (e.keyCode === 86 && e.ctrlKey === true) ||
                (e.keyCode === 88 && e.ctrlKey === true)) {
                return;
            }
            // Ensure that it is a number and stop the keypress
            if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105) && e.keyCode !== 190 && e.keyCode !== 110) {
                e.preventDefault();
            }
        });

        // Handle focus event to select all text when input contains "0"
        input.addEventListener('focus', (e) => {
            const target = e.target as HTMLInputElement;
            if (target.value === '0') {
                target.select();
            }
        });

        // Handle keypress to replace "0" with first typed number
        input.addEventListener('keypress', (e) => {
            const target = e.target as HTMLInputElement;
            const key = e.key;
            
            // If the current value is "0" and user types a number, replace the 0
            if (target.value === '0' && /[0-9]/.test(key)) {
                e.preventDefault();
                target.value = key;
                // Trigger input event manually to update the component state
                const inputEvent = new Event('input', { bubbles: true });
                target.dispatchEvent(inputEvent);
            }
        });

        // Handle input validation 
        input.addEventListener('input', (e) => {
            const target = e.target as HTMLInputElement;
            this.validatePercentageInput(target);
            const numericValue = parseFloat(target.value);
            if (!isNaN(numericValue) && numericValue > 0) {
                const clampedValue = Math.max(0.1, Math.min(100, numericValue));
                if (section === 'on-win') {
                    this.onWinPercentage = clampedValue;
                } else {
                    this.onLossPercentage = clampedValue;
                }
            }
        });

        // Handle blur event to ensure valid percentage range
        input.addEventListener('blur', (e) => {
            const target = e.target as HTMLInputElement;
            const value = parseFloat(target.value);
            if (target.value === '' || isNaN(value) || value === 0 || value < 0.1) {
                target.value = '0.1';
                if (section === 'on-win') {
                    this.onWinPercentage = 0.1;
                } else {
                    this.onLossPercentage = 0.1;
                }
            } else if (value > 100) {
                target.value = '100';
                if (section === 'on-win') {
                    this.onWinPercentage = 100;
                } else {
                    this.onLossPercentage = 100;
                }
            } else {
                const clampedValue = Math.max(0.1, Math.min(100, value));
                target.value = clampedValue.toString();
                if (section === 'on-win') {
                    this.onWinPercentage = clampedValue;
                } else {
                    this.onLossPercentage = clampedValue;
                }
            }
        });
    }

    getOnWinMode() {
        return this.onWinMode;
    }

    getOnLossMode() {
        return this.onLossMode;
    }

    getOnWinPercentage() {
        return this.onWinPercentage;
    }

    getOnLossPercentage() {
        return this.onLossPercentage;
    }

    private handleResetClick(section: 'on-win' | 'on-loss') {
        if (section === 'on-win') {
            this.onWinMode = 'reset';
            this.onWinPercentage = 0;
            // Reset the input value to 0.1
            const input = document.querySelector('.on-win-percentage') as HTMLInputElement;
            if (input) input.value = '0';
        } else {
            this.onLossMode = 'reset';
            this.onLossPercentage = 0;
            // Reset the input value to 0.1
            const input = document.querySelector('.on-loss-percentage') as HTMLInputElement;
            if (input) input.value = '0';
        }
        
        this.updateButtonStates();
        this.updateInputStates();
    }

    private handleIncreaseClick(section: 'on-win' | 'on-loss') {
        if (section === 'on-win') {
            this.onWinMode = 'increase';
            this.onWinPercentage = 0.1;
            const input = document.querySelector('.on-win-percentage') as HTMLInputElement;
            if (input) input.value = '0.1';
        } else {
            this.onLossMode = 'increase';
            this.onLossPercentage = 0.1;
            const input = document.querySelector('.on-loss-percentage') as HTMLInputElement;
            if (input) input.value = '0.1';
        }
        this.updateButtonStates();
        this.updateInputStates();
    }

    private updateButtonStates() {
        const onWinReset = document.querySelector('[data-section="on-win"][data-action="reset"]');
        const onWinIncrease = document.querySelector('[data-section="on-win"][data-action="increase"]');
        if (onWinReset && onWinIncrease) {
            onWinReset.classList.toggle('active', this.onWinMode === 'reset');
            onWinIncrease.classList.toggle('active', this.onWinMode === 'increase');
        }
        const onLossReset = document.querySelector('[data-section="on-loss"][data-action="reset"]');
        const onLossIncrease = document.querySelector('[data-section="on-loss"][data-action="increase"]');
        
        if (onLossReset && onLossIncrease) {
            onLossReset.classList.toggle('active', this.onLossMode === 'reset');
            onLossIncrease.classList.toggle('active', this.onLossMode === 'increase');
        }
    }


    private updateInputStates() {
        const onWinInput = document.querySelector('.on-win-percentage') as HTMLInputElement;
        const onLossInput = document.querySelector('.on-loss-percentage') as HTMLInputElement;
        if (onWinInput) {
            onWinInput.disabled = this.onWinMode === 'reset';
        }
        if (onLossInput) {
            onLossInput.disabled = this.onLossMode === 'reset';
        }
    }

    setOnWinMode(mode: 'reset' | 'increase') {
        this.onWinMode = mode;
        this.updateButtonStates();
        this.updateInputStates();
    }

    setOnLossMode(mode: 'reset' | 'increase') {
        this.onLossMode = mode;
        this.updateButtonStates();
        this.updateInputStates();
    }
}