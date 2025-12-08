import { getTranslation } from "../../../../helpers/helper";
import { gamePlayComponent } from "../../index";

export class WheelSegmentSelector {
  sliderPosition: number = 1;
  isDragging: boolean = false;
  private rowValues: number[] = [10, 20, 30, 40, 50];
  private lastSentSegmentValue: number | null = null;
  private isInitialized: boolean = false;
  private container: HTMLElement | null = null;

  constructor() {
    this.setSliderPosition(1);
  }

  public addEventListeners(): void {
    this.initialize();
  }

  // Initialize the component with proper setup
  public initialize(): void {
    if (this.isInitialized) {
      return;
    }

    this.container = document.querySelector(
      ".row-center-blocks"
    ) as HTMLElement;
    if (!this.container) {
      console.warn(
        "[WheelSegmentSelector] Container not found during initialization"
      );
      return;
    }

    this.updateUI();
    this.attachAllEventListeners();
    this.isInitialized = true;
    
    setTimeout(() => {
      this.sendInitialSegmentToIframe();
    }, 200);
  }

  // Clean up the component state
  public cleanup(): void {
    this.resetLastSentValue();
    this.isInitialized = false;
    this.container = null;
  }

  // Attach all event listeners
  private attachAllEventListeners(): void {
    const sliderButton = document.getElementById("sliderHandle");
    const sliderContainer = document.querySelector(".row-center-blocks");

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
      const sliderOptions = document.querySelectorAll(".slider-option");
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

    const sliderOptions = document.querySelectorAll(".slider-option");
    sliderOptions.forEach((option, index) => {
      option.addEventListener("click", (e) => {
        e.stopPropagation();
        this.setSliderPosition(index + 1);
      });
    });
  }

  private sendInitialSegmentToIframe(): void {
    try {
      const currentAdapter =
        gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && "sendToIframe" in currentAdapter) {
        const segmentData = {
          segmentValue: this.getCurrentRowValue(),
        };
        (currentAdapter as any).sendToIframe(
          "WHEEL_SEGMENT_UPDATED",
          segmentData
        );
        this.lastSentSegmentValue = this.getCurrentRowValue();
      } else {
      }
    } catch (error) {
      console.error(
        "[WheelSegmentSelector] Error sending initial segment value to iframe:",
        error
      );
    }
  }

  // Add method to send segment value to iframe (only sends when different from last sent value)
  private sendSegmentToIframe(segmentValue: number): void {
    if (this.lastSentSegmentValue === segmentValue) {
      return;
    }

    try {
      const currentAdapter =
        gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && "sendToIframe" in currentAdapter) {
        const segmentData = {
          segmentValue: segmentValue,
        };
        (currentAdapter as any).sendToIframe(
          "WHEEL_SEGMENT_UPDATED",
          segmentData
        );
        this.lastSentSegmentValue = segmentValue;
      } else {
      }
    } catch (error) {
      console.error(
        "[WheelSegmentSelector] Error sending segment value to iframe:",
        error
      );
    }
  }

  // Add method to reset the last sent value when needed
  resetLastSentValue(): void {
    this.lastSentSegmentValue = null;
  }

  // Get the current row value based on slider position
  getCurrentRowValue(): number {
    return this.rowValues[this.sliderPosition - 1];
  }

  // Get the static minimum possible row value (always 10)
  getMinRowValue(): number {
    return this.rowValues[0];
  }

  // Get the maximum possible row value (always 50)
  getMaxRowValue(): number {
    return this.rowValues[this.rowValues.length - 1];
  }

  setSliderPosition(position: number) {
    const newPosition = Math.max(1, Math.min(this.rowValues.length, position));

    // Only update if the position actually changed
    if (this.sliderPosition !== newPosition) {
      this.sliderPosition = newPosition;
      this.updateUI();

      // Send segment value to iframe only if it's different from last sent value
      this.sendSegmentToIframe(this.getCurrentRowValue());
    }
  }

  updateUI() {
    const sliderOptions = document.querySelectorAll(".slider-option");
    const sliderButton = document.getElementById("sliderHandle");

    // Update row blocks based on slider position
    sliderOptions.forEach((option, index) => {
      const optionElement = option as HTMLElement;
      if (index < this.sliderPosition) {
        optionElement.classList.add("active");
        optionElement.classList.remove("inactive");
      } else {
        optionElement.classList.remove("active");
        optionElement.classList.add("inactive");
      }
    });

    // Update the displayed text value
    const leftTextElement = document.querySelector(
      ".row-block-left .row-block-text"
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
        ".row-center-blocks"
      ) as HTMLElement;

      if (lastActiveOption && container) {
        const optionCenter =
          lastActiveOption.offsetLeft + lastActiveOption.offsetWidth / 2;
        const buttonOffset = sliderButton.offsetWidth / 2;

        sliderButton.style.left = `${optionCenter - buttonOffset}px`;
      }
    }
  }

  startDrag(e: MouseEvent | TouchEvent) {
    this.isDragging = true;
    this.handleDrag(e);
  }

  handleDrag(e: MouseEvent | TouchEvent) {
    if (!this.isDragging) return;

    const sliderContainer = document.querySelector(
      ".row-center-blocks"
    ) as HTMLElement;
    if (!sliderContainer) return;

    const rect = sliderContainer.getBoundingClientRect();
    const clientX = e instanceof MouseEvent ? e.clientX : e.touches[0].clientX;
    const relativeX = clientX - rect.left;

    const sliderOptions = document.querySelectorAll(".slider-option");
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
            <div class="slider-button-icon-container">
                <div class="slider-button-icon-line-contianer">
                    <div class="slider-button-icon-line"></div>
                    <div class="slider-button-icon-line"></div>
                    <div class="slider-button-icon-line"></div>
                </div>
            </div>
        `;
  }

  render() {
    return `
            <text class="row-label">Segment</text>
            <div class="wheel-input-row">
                <div class="row-block-left">
                    <text class="row-block-text">${this.getMinRowValue()}</text>
                </div>
                <div class="row-center-blocks">
                    <div class="slider-option active"></div>
                    <div class="slider-option inactive"></div>
                    <div class="slider-option inactive"></div>
                    <div class="slider-option inactive"></div>
                    <div class="slider-option inactive"></div>
                    <div class="slider-button" id="sliderHandle">${this.renderSliderButton()}</div>
                </div>
                <div class="row-block-right">
                    <text class="row-block-text">${this.getMaxRowValue()}</text>
                </div>
            </div>
        `;
  }
}
