import { getTranslation } from "../../../../helpers/helper";
import { gamePlayComponent } from "../../index";

export class PlinkoRowsSelector {
  sliderPosition: number = 1;
  isDragging: boolean = false;
  private rowValues: number[] = [8, 9, 10, 11, 12, 13, 14, 15, 16];
  private onRowsChangeCallback?: (rows: number) => void;
  private lastSentRowValue: number | null = null;
  private isInitialized: boolean = false;
  
  constructor() {
    this.setSliderPosition(1);
  }
  
  // Initialize the component with proper setup
  public initialize(): void {
    if (this.isInitialized) {
      return;
    }

    this.updateUI();
    this.isInitialized = true;
    
    setTimeout(() => {
      this.sendInitialRowsToIframe();
    }, 200);
  }

  // Clean up the component state
  public cleanup(): void {
    this.resetLastSentValue();
    this.isInitialized = false;
  }

  private sendInitialRowsToIframe(): void {
    try {
      const currentAdapter =
        gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && "sendToIframe" in currentAdapter) {
        const rowsData = {
          rowValue: this.getCurrentRowValue(),
        };
        (currentAdapter as any).sendToIframe(
          "PLINKO_ROWS_UPDATED",
          rowsData
        );
        this.lastSentRowValue = this.getCurrentRowValue();
      } else {
        console.warn(
          "[PlinkoRowsSelector] No current game adapter available or sendToIframe method not found"
        );
      }
    } catch (error) {
      console.error(
        "[PlinkoRowsSelector] Error sending initial rows value to iframe:",
        error
      );
    }
  }

  // Add method to send rows value to iframe (only sends when different from last sent value)
  private sendRowsToIframe(rowValue: number): void {
    if (this.lastSentRowValue === rowValue) {
      return;
    }

    try {
      const currentAdapter =
        gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && "sendToIframe" in currentAdapter) {
        const rowsData = {
          rowValue: rowValue,
        };
        (currentAdapter as any).sendToIframe(
          "PLINKO_ROWS_UPDATED",
          rowsData
        );
        this.lastSentRowValue = rowValue;
      } else {
        console.warn(
          "[PlinkoRowsSelector] No current game adapter available or sendToIframe method not found"
        );
      }
    } catch (error) {
      console.error(
        "[PlinkoRowsSelector] Error sending rows value to iframe:",
        error
      );
    }
  }

  // Add method to reset the last sent value when needed
  resetLastSentValue(): void {
    this.lastSentRowValue = null;
  }
  
  getCurrentRowValue(): number {
    return this.rowValues[this.sliderPosition - 1];
  }
  
  getMinRowValue(): number {
    return this.rowValues[0];
  }
  
  getMaxRowValue(): number {
    return this.rowValues[this.rowValues.length - 1];
  }
  
  setOnRowsChange(callback: (rows: number) => void) {
    this.onRowsChangeCallback = callback;
  }
  
  setSliderPosition(position: number) {
    const newPosition = Math.max(
      1,
      Math.min(this.rowValues.length, position)
    );

    // Only update if the position actually changed
    if (this.sliderPosition !== newPosition) {
      this.sliderPosition = newPosition;
      this.updateUI();
      
      // Trigger callback when position changes
      if (this.onRowsChangeCallback) {
        this.onRowsChangeCallback(this.getCurrentRowValue());
      }

      // Send rows value to iframe only if it's different from last sent value
      this.sendRowsToIframe(this.getCurrentRowValue());
    }
  }

  updateUI() {
    const sliderOptions = document.querySelectorAll(".plinko-slider-option");
    const sliderButton = document.getElementById("plinkoSliderHandle");
    
    // Update row blocks based on slider position
    sliderOptions.forEach((option, index) => {
      const optionElement = option as HTMLElement;
      if (index < this.sliderPosition) {
        optionElement.classList.add("plinko-active");
        optionElement.classList.remove("plinko-inactive");
      } else {
        optionElement.classList.remove("plinko-active");
        optionElement.classList.add("plinko-inactive");
      }
    });
    
    // Update the displayed text value
    const leftTextElement = document.querySelector(
      ".plinko-row-block-left .plinko-row-block-text"
    ) as HTMLElement;
    if (leftTextElement) {
      leftTextElement.textContent = this.getCurrentRowValue().toString();
    }
    
    // Position the slider button based on the center of the last active option
    if (sliderButton && sliderOptions.length > 0) {
      const lastActiveOptionIndex = this.sliderPosition - 1;
      const lastActiveOption = sliderOptions[
        lastActiveOptionIndex
      ] as HTMLElement;
      const container = document.querySelector(
        ".plinko-row-center-blocks"
      ) as HTMLElement;
      
      if (lastActiveOption && container) {
        const optionCenter =
          lastActiveOption.offsetLeft + lastActiveOption.offsetWidth / 2;
        const buttonOffset = sliderButton.offsetWidth / 2;

        sliderButton.style.left = `${optionCenter - buttonOffset}px`;
      }
    }
  }

  addEventListeners() {
    this.initialize(); // Initialize when event listeners are added
    
    const sliderButton = document.getElementById("plinkoSliderHandle");
    const sliderContainer = document.querySelector(".plinko-row-center-blocks");

    // Drag events on the slider button
    sliderButton?.addEventListener("mousedown", (e) => this.startDrag(e));
    document.addEventListener("mousemove", (e) => this.handleDrag(e));
    document.addEventListener("mouseup", () => this.endDrag());

    // Touch events for mobile
    sliderButton?.addEventListener("touchstart", (e) => this.startDrag(e));
    document.addEventListener("touchmove", (e) => this.handleDrag(e));
    document.addEventListener("touchend", () => this.endDrag());
    
    // Click on container to move slider to that position
    sliderContainer?.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;
      // Check if the click is on the button itself or the icon within it
      if (
        target === sliderButton ||
        (sliderButton && sliderButton.contains(target))
      ) {
        return;
      }
      
      const sliderOptions = document.querySelectorAll(".plinko-slider-option");
      let clickedPosition = -1;
      
      // Find which option was clicked
      sliderOptions.forEach((option, index) => {
        if (option.contains(target)) {
          clickedPosition = index + 1;
        }
      });
      
      // If a specific option was clicked, set the position
      if (clickedPosition !== -1) {
        this.setSliderPosition(clickedPosition);
      } else {
        // Fallback for clicks on the container itself (the empty space)
        const rect = sliderContainer.getBoundingClientRect();
        const relativeX = (e as MouseEvent).clientX - rect.left;
        
        // Calculate the position based on relativeX
        const totalWidth = rect.width;
        const position = Math.ceil(
          (relativeX / totalWidth) * this.rowValues.length
        );
        this.setSliderPosition(position);
      }
    });

    // Click on individual row blocks (slider options)
    const sliderOptions = document.querySelectorAll(".plinko-slider-option");
    sliderOptions.forEach((option, index) => {
      option.addEventListener("click", (e) => {
        e.stopPropagation(); 
        this.setSliderPosition(index + 1);
      });
    });
  }

  startDrag(e: MouseEvent | TouchEvent) {
    this.isDragging = true;
    this.handleDrag(e);
  }

  handleDrag(e: MouseEvent | TouchEvent) {
    if (!this.isDragging) return;

    const sliderContainer = document.querySelector(
      ".plinko-row-center-blocks"
    ) as HTMLElement;
    if (!sliderContainer) return;

    const rect = sliderContainer.getBoundingClientRect();
    const clientX = e instanceof MouseEvent ? e.clientX : e.touches[0].clientX;
    const relativeX = clientX - rect.left;

    const sliderOptions = document.querySelectorAll(".plinko-slider-option");
    let closestPosition = 1;
    let minDistance = Infinity;

    sliderOptions.forEach((option, index) => {
      const optionRect = option.getBoundingClientRect();
      const optionCenter = optionRect.left - rect.left + optionRect.width / 2;
      const distance = Math.abs(relativeX - optionCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestPosition = index + 1;
      }
    });

    this.setSliderPosition(closestPosition);
  }

  endDrag() {
    this.isDragging = false;
  }

  renderSliderButton() {
    return `
            <div class="plinko-slider-button-icon-container">
                <div class="plinko-slider-button-icon-line-container">
                    <div class="plinko-slider-button-icon-line"></div>
                    <div class="plinko-slider-button-icon-line"></div>
                    <div class="plinko-slider-button-icon-line"></div>
                </div>
            </div>
        `;
  }

  render() {
    return `
            <text class="plinko-row-label">${getTranslation("Rows")}</text>
            <div class="plinko-input-row">
                <div class="plinko-row-block-left">
                    <text class="plinko-row-block-text">${this.getMinRowValue()}</text>
                </div>
                <div class="plinko-row-center-blocks">
                    <div class="plinko-slider-option plinko-active"></div>
                    <div class="plinko-slider-option plinko-inactive"></div>
                    <div class="plinko-slider-option plinko-inactive"></div>
                    <div class="plinko-slider-option plinko-inactive"></div>
                    <div class="plinko-slider-option plinko-inactive"></div>
                    <div class="plinko-slider-option plinko-inactive"></div>
                    <div class="plinko-slider-option plinko-inactive"></div>
                    <div class="plinko-slider-option plinko-inactive"></div>
                    <div class="plinko-slider-option plinko-inactive"></div>
                    <div class="plinko-slider-button" id="plinkoSliderHandle">${this.renderSliderButton()}</div>
                </div>
                <div class="plinko-row-block-right">
                    <text class="plinko-row-block-text">${this.getMaxRowValue()}</text>
                </div>
            </div>
        `;
  }
}
