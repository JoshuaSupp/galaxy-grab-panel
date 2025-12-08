export class StopOnLossAndWin {
  private stopOnWin: number;
  private stopOnLoss: number;

  constructor() {}

  render() {
    return `
        <div class="stop-autoplay-on-win-section">
            <text class="stop-autoplay-section-container-text">Stop On Win</text>
            <div class="stop-autoplay-section-container-h">
                <div class="stop-autoplay-percentage-dropdown-states">
                    <div class="stop-autoplay-percentage-dropdown">
                        <div class="stop-autoplay-percentage-dropdown-text">
                            <div class="stop-autoplay-percentage-dropdown-state">
                                <div class="stop-autoplay-percentage-dropdown-content">
                                    <div class="stop-autoplay-percentage-container">
                                        <input type="tel" 
                                               class="stop-autoplay-percentage-text stop-on-win-input"
                                               placeholder="0"
                                               inputmode="decimal"
                                               pattern="[0-9]*\\.?[0-9]*"
                                               onkeypress="return /[0-9.]/.test(event.key) && !(event.key === '.' && event.target.value.includes('.')) && !['(', ')', '/', '*', ',', '+', '-', '=', '#', '@', '!', ', '%', '^', '&'].includes(event.key)"
                                               oninput="let val = this.value.replace(/[^0-9.]/g, ''); let parts = val.split('.'); if (parts.length > 2) { val = parts[0] + '.' + parts.slice(1).join(''); } this.value = val;"
                                               onpaste="return false">
                                        <div class="stop-autoplay-percentage-icon">
                                            <text class="stop-autoplay-percentage-icon-text">$</text>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
              <div class="stop-autoplay-on-loss-section">
            <text class="stop-autoplay-section-container-text">Stop On Loss</text>
            <div class="stop-autoplay-section-container-h">
                <div class="stop-autoplay-percentage-dropdown-states">
                    <div class="stop-autoplay-percentage-dropdown">
                        <div class="stop-autoplay-percentage-dropdown-text">
                            <div class="stop-autoplay-percentage-dropdown-state">
                                <div class="stop-autoplay-percentage-dropdown-content">
                                    <div class="stop-autoplay-percentage-container">
                                        <input type="tel" 
                                               class="stop-autoplay-percentage-text stop-on-loss-input"
                                               placeholder="0"
                                               inputmode="decimal"
                                               pattern="[0-9]*\\.?[0-9]*"
                                               onkeypress="return /[0-9.]/.test(event.key) && !(event.key === '.' && event.target.value.includes('.')) && !['(', ')', '/', '*', ',', '+', '-', '=', '#', '@', '!', ', '%', '^', '&'].includes(event.key)"
                                               oninput="let val = this.value.replace(/[^0-9.]/g, ''); let parts = val.split('.'); if (parts.length > 2) { val = parts[0] + '.' + parts.slice(1).join(''); } this.value = val;"
                                               onpaste="return false">
                                        <div class="stop-autoplay-percentage-icon">
                                            <text class="stop-autoplay-percentage-icon-text">$</text>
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
    const stopOnWinInput = document.querySelector('.stop-on-win-input') as HTMLInputElement;
    const stopOnLossInput = document.querySelector('.stop-on-loss-input') as HTMLInputElement;

    stopOnWinInput.addEventListener('input', (e) => {
        this.stopOnWin = parseFloat((e.target as HTMLInputElement).value);
    });

    stopOnLossInput.addEventListener('input', (e) => {
        this.stopOnLoss = parseFloat((e.target as HTMLInputElement).value);
    });
  }

    getStopOnWin() {
        return this.stopOnWin;
    }

    getStopOnLoss() {
        return this.stopOnLoss;
    }
}