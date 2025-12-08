import { getTranslation } from "../../../../helpers/helper";
import { storeClass } from "../../../../classes/GamePlay";
import { gamePlayComponent } from "../../index"; // Add this import

export class MineSelector {
  sliderPosition: number = 1; 
  isDragging: boolean = false;
  minCount: number = 1;
  maxCount: number = 24;
  onMineCountChange?: (mineCount: number) => void;
  private lastSentMineCount: number | null = null; 

  constructor(initialPosition?: number) {
    // Load config first to ensure proper min/max values
    this.loadConfigFromStore();
    
    // Set initial position, ensuring it's within valid range
    const startPosition = initialPosition !== undefined ? initialPosition : this.minCount;
    this.setSliderPosition(Math.max(this.minCount, startPosition));
    
    // Send minimum mine count to iframe immediately after initialization
    this.sendInitialMineCountToIframe();
  }

  private loadConfigFromStore() {
    const config = storeClass.getConfig();
    const gameSpecificConfig = config?.gameSpecificConfig || {};
    
    // Ensure minimum values are set correctly
    this.minCount = Math.max(1, gameSpecificConfig.minCount || 1);
    this.maxCount = Math.min(24, gameSpecificConfig.maxCount || 24);
    
    // If current position is below minimum, reset it
    if (this.sliderPosition < this.minCount) {
      this.sliderPosition = this.minCount;
    }
  }

  // New method to send initial minimum mine count to iframe
  private sendInitialMineCountToIframe(): void {
    try {
      // Get the current game adapter through gamePlayComponent
      const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && 'sendToIframe' in currentAdapter) {
        const mineData = {
          mineCount: this.minCount, // Send minimum count initially
        };
        (currentAdapter as any).sendToIframe('MINE_COUNT_UPDATED', mineData);
        this.lastSentMineCount = this.minCount; // Track that we sent the minimum
      } else {
        console.warn('[MineSelector] No current game adapter available or sendToIframe method not found');
      }
    } catch (error) {
      console.error('[MineSelector] Error sending initial mine count to iframe:', error);
    }
  }

  setOnMineCountChange(callback: (mineCount: number) => void) {
    this.onMineCountChange = callback;
  }

  setSliderPosition(position: number) {
    // Ensure position is always within valid range
    const newPosition = Math.max(this.minCount, Math.min(this.maxCount, position));
    
    // Only update if the position actually changed
    if (this.sliderPosition !== newPosition) {
      this.sliderPosition = newPosition;
      this.updateUI();
      this.onMineCountChange?.(this.sliderPosition);
      
      // Send mine count to iframe only if it's different from last sent value
      this.sendMineCountToIframe(this.sliderPosition);
    }
  }

  // Add a method to reset the last sent value when needed
  resetLastSentValue(): void {
    this.lastSentMineCount = null;
  }

  // Modified method to send mine count to iframe (now only sends when user interacts)
  private sendMineCountToIframe(mineCount: number): void {
    // Only send if the value is different from the last sent value
    if (this.lastSentMineCount === mineCount) {
      return;
    }
    
    try {
      // Get the current game adapter through gamePlayComponent
      const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && 'sendToIframe' in currentAdapter) {
        const mineData = {
          mineCount: mineCount,
        };
        (currentAdapter as any).sendToIframe('MINE_COUNT_UPDATED', mineData);
        this.lastSentMineCount = mineCount; // Update the last sent value
      } else {
        console.warn('[MineSelector] No current game adapter available or sendToIframe method not found');
      }
    } catch (error) {
      console.error('[MineSelector] Error sending mine count to iframe:', error);
    }
  }

  // Add a method to reset to minimum when switching modes
  resetToMinimum() {
    this.loadConfigFromStore();
    this.setSliderPosition(this.minCount);
    // Send the minimum value to iframe when resetting
    this.sendInitialMineCountToIframe();
  }

  getMineCount(): number {
    return this.sliderPosition;
  }

  updateUI() {
    const sliderTrack = document.querySelector('.mine-slider-track') as HTMLElement;
    const sliderButton = document.getElementById('mineSliderHandle') as HTMLElement;
    const mineCountDisplay = document.querySelector('.mine-count-text') as HTMLElement;

    if (mineCountDisplay) {
      mineCountDisplay.textContent = this.sliderPosition.toString();
    }

    // Position the slider button
    if (sliderButton && sliderTrack) {
      const trackWidth = sliderTrack.offsetWidth - sliderButton.offsetWidth;
      const range = this.maxCount - this.minCount;
      const percentage = (this.sliderPosition - this.minCount) / range;
      const leftPosition = percentage * trackWidth;
      
      sliderButton.style.left = `${leftPosition}px`;
    }

    // Update the track fill
    const sliderFill = document.querySelector('.mine-slider-fill') as HTMLElement;
    if (sliderFill) {
      const percentage = (this.sliderPosition - this.minCount) / (this.maxCount - this.minCount);
      sliderFill.style.width = `${percentage * 100}%`;
    }
  }

  addEventListeners() {
    const sliderButton = document.getElementById('mineSliderHandle');
    const sliderTrack = document.querySelector('.mine-slider-track');

    // Drag events on the slider button
    sliderButton?.addEventListener('mousedown', (e) => this.startDrag(e));
    document.addEventListener('mousemove', (e) => this.handleDrag(e));
    document.addEventListener('mouseup', () => this.endDrag());

    // Touch events for mobile
    sliderButton?.addEventListener('touchstart', (e) => this.startDrag(e));
    document.addEventListener('touchmove', (e) => this.handleDrag(e));
    document.addEventListener('touchend', () => this.endDrag());

    // Click on track to move slider to that position
    sliderTrack?.addEventListener('click', (e) => {
      if (e.target === sliderButton || sliderButton?.contains(e.target as Node)) {
        return; // Don't handle clicks on the button itself
      }

      const rect = sliderTrack.getBoundingClientRect();
      const relativeX = (e as MouseEvent).clientX - rect.left;
      const percentage = Math.max(0, Math.min(1, relativeX / rect.width));
      const position = Math.round(this.minCount + (percentage * (this.maxCount - this.minCount)));
      this.setSliderPosition(position);
    });
  }

  startDrag(e: MouseEvent | TouchEvent) {
    this.isDragging = true;
    this.handleDrag(e);
  }

  handleDrag(e: MouseEvent | TouchEvent) {
    if (!this.isDragging) return;

    const sliderTrack = document.querySelector('.mine-slider-track') as HTMLElement;
    const sliderButton = document.getElementById('mineSliderHandle') as HTMLElement;
    if (!sliderTrack || !sliderButton) return;

    const rect = sliderTrack.getBoundingClientRect();
    const clientX = e instanceof MouseEvent ? e.clientX : e.touches[0].clientX;
    const relativeX = clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, relativeX / rect.width));
    const position = Math.round(this.minCount + (percentage * (this.maxCount - this.minCount)));
    
    this.setSliderPosition(position);
  }

  endDrag() {
    this.isDragging = false;
  }

  render() {
    return `
      <text class="mine-label">${getTranslation('Mines') || 'Mines'}</text>
      <div class="mine-input-container">
        <div class="mine-slider-container">
          <div class="mine-slider-track">
            <div class="mine-slider-fill"></div>
            <div class="mine-slider-button" id="mineSliderHandle">
              <div class="mine-slider-handle-icon"></div>
            </div>
          </div>
        </div>
        <div class="mine-count-right">
          <text class="mine-count-text">${this.sliderPosition}</text>
        </div>
      </div>
    `;
  }
}