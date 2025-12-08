import { getTranslation } from "../../../../helpers/helper";
import { storeClass } from "../../../../classes/GamePlay";
import { gamePlayComponent } from "../../index"; 

export class PlinkoNoOfBallsSlider {
  sliderPosition: number = 1;
  isDragging: boolean = false;
  minCount: number = 1;
  maxCount: number = 10;
  onNoOfBallsChange?: (noOfBalls: number) => void;
  private lastSentBallCount: number | null = null;
  private isInitialized: boolean = false;

  constructor(initialPosition?: number) {
    this.loadConfigFromStore();
    const startPosition = initialPosition !== undefined ? initialPosition : this.minCount;
    this.setSliderPosition(startPosition);
  }

  public initialize(): void {
    if (this.isInitialized) {
      return;
    }

    this.updateUI();
    this.isInitialized = true;
    
    setTimeout(() => {
      this.sendInitialBallCountToIframe();
    }, 200);
  }

  public cleanup(): void {
    this.resetLastSentValue();
    this.isInitialized = false;
  }

  private loadConfigFromStore() {
    const config = storeClass.getConfig();
    const gameSpecificConfig = config?.gameSpecificConfig || {};
    
    this.minCount = gameSpecificConfig.minNoOfBalls || 1;
    this.maxCount = gameSpecificConfig.maxNoOfBalls || 10;
  }


  private sendInitialBallCountToIframe(): void {
    try {
      const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && 'sendToIframe' in currentAdapter) {
        const ballData = {
          ballCount: 1,
        };
        (currentAdapter as any).sendToIframe('BALL_COUNT_UPDATED', ballData);
        this.lastSentBallCount = 1; 
      } else {
        console.warn('[PlinkoNoOfBallsSlider] No current game adapter available or sendToIframe method not found');
      }
    } catch (error) {
      console.error('[PlinkoNoOfBallsSlider] Error sending initial ball count to iframe:', error);
    }
  }

  setOnNoOfBallsChange(callback: (noOfBalls: number) => void) {
    this.onNoOfBallsChange = callback;  
  }

  setSliderPosition(position: number) {
    const newPosition = Math.max(this.minCount, Math.min(this.maxCount, position));
    if (this.sliderPosition !== newPosition) {
      this.sliderPosition = newPosition;
      this.updateUI();
      this.onNoOfBallsChange?.(this.sliderPosition);
      this.sendBallCountToIframe(this.sliderPosition);
    }
  }

  resetLastSentValue(): void {
    this.lastSentBallCount = null;
  }

  private sendBallCountToIframe(ballCount: number): void {
    if (this.lastSentBallCount === ballCount) {
      return;
    }
    
    try {
      const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && 'sendToIframe' in currentAdapter) {
        const ballData = {
          ballCount: ballCount,
        };
        (currentAdapter as any).sendToIframe('BALL_COUNT_UPDATED', ballData);
        this.lastSentBallCount = ballCount; 
      } else {
        console.warn('[PlinkoNoOfBallsSlider] No current game adapter available or sendToIframe method not found');
      }
    } catch (error) {
      console.error('[PlinkoNoOfBallsSlider] Error sending ball count to iframe:', error);
    }
  }

  resetToMinimum() {
    this.loadConfigFromStore();
    this.setSliderPosition(this.minCount);
    this.sendInitialBallCountToIframe();
  }

  getNoOfBalls(): number {
    return this.sliderPosition;
  }

  updateUI() {
    const sliderTrack = document.querySelector('.plinko-no-of-balls-slider-track') as HTMLElement;
    const sliderButton = document.getElementById('plinkoNoOfBallsSliderHandle') as HTMLElement;
    const noOfBallsDisplay = document.querySelector('.plinko-no-of-balls-count-display') as HTMLElement;

    if (noOfBallsDisplay) {
      noOfBallsDisplay.textContent = this.sliderPosition.toString();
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
    const sliderFill = document.querySelector('.plinko-no-of-balls-slider-fill') as HTMLElement;
    if (sliderFill) {
      const percentage = (this.sliderPosition - this.minCount) / (this.maxCount - this.minCount);
      sliderFill.style.width = `${percentage * 100}%`;
    }
  }

  addEventListeners() {
    this.initialize(); 
    
    const sliderButton = document.getElementById('plinkoNoOfBallsSliderHandle');
    const sliderTrack = document.querySelector('.plinko-no-of-balls-slider-track');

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

    const sliderTrack = document.querySelector('.plinko-no-of-balls-slider-track') as HTMLElement;
    const sliderButton = document.getElementById('plinkoNoOfBallsSliderHandle') as HTMLElement;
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
      <text class="plinko-no-of-balls-label">${'Number Of Balls'}</text>
      <div class="plinko-no-of-balls-input-container">
        <div class="plinko-no-of-balls-count-left">
          <text class="plinko-no-of-balls-count-text">${this.minCount}</text>
        </div>
        <div class="plinko-no-of-balls-slider-container">
          <div class="plinko-no-of-balls-slider-track">
            <div class="plinko-no-of-balls-slider-fill"></div>
            <div class="plinko-no-of-balls-slider-button" id="plinkoNoOfBallsSliderHandle">
              <div class="plinko-no-of-balls-slider-handle-icon"></div>
            </div>
          </div>
          <div class="plinko-no-of-balls-count-display">${this.sliderPosition}</div>
        </div>
        <div class="plinko-no-of-balls-count-right">
          <text class="plinko-no-of-balls-count-text">${this.maxCount}</text>
        </div>
      </div>
    `;
  }
}