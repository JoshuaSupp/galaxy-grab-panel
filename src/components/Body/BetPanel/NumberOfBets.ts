import { getTranslation } from '../../../helpers/helper';

export class NumberOfBets {
    private selectedValue: string = '∞';
    private isOpen: boolean = false;
    private options: string[] = ['∞', '10', '100'];

    render() {
        return `
            <div class="number-of-bets-section">
                <div class="segment-label">
                    <span>${getTranslation('Number of Bets')}</span>
                </div>
                <div class="segment-dropdown" id="number-of-bets-dropdown">
                    <div class="dropdown-trigger" data-action="toggle-dropdown">
                        <div class="dropdown-text">
                            <div class="dropdown-state-layer">
                                <div class="dropdown-text-content">
                                    <div class="number-of-bets-text-container">
                                        <text class="dropdown-text-content-text selected-value">${this.selectedValue}</text>
                                        <div class="number-of-bets-container-h">
                                            ${this.renderOptions()}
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

    private renderOptions() {
        return this.options.map(option => `
            <div class="number-of-bets-container-h-item ${option === this.selectedValue ? 'active' : ''}">
                <text class="number-of-bets-container-h-item-text">${option}</text>
            </div>
        `).join('');
    }


    addEventListeners() {
        const container = document.getElementById('number-of-bets-dropdown');
        if (!container) return;

        // Make the visible option items clickable (the ones in number-of-bets-container-h)
        const optionItems = container.querySelectorAll('.number-of-bets-container-h-item');
        optionItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const textElement = item.querySelector('.number-of-bets-container-h-item-text');
                const value = textElement?.textContent?.trim();
                if (value) {
                    this.selectOption(value);
                }
            });
        });
    }



    private selectOption(value: string) {
        this.selectedValue = value;
        this.updateDisplay();
    }

    private updateDisplay() {
        const selectedValueElement = document.querySelector('.selected-value');
        if (selectedValueElement) {
            selectedValueElement.textContent = this.selectedValue;
        }

        // Update option highlights in the existing structure
        const options = document.querySelectorAll('.number-of-bets-container-h-item');
        options.forEach(option => {
            const text = option.querySelector('.number-of-bets-container-h-item-text')?.textContent?.trim();
            if (text === this.selectedValue) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });
    }

    getSelectedValue() {
        return this.selectedValue;
    }

    setSelectedValue(value: string) {
        if (this.options.includes(value)) {
            this.selectedValue = value;
            this.updateDisplay();
        }
    }
}