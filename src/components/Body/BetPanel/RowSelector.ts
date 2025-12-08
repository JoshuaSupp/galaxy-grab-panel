import { getTranslation } from "../../../helpers/helper";

export class RowSelector {
    sliderPosition: number = 1;
    isDragging: boolean = false;

    constructor() {
        this.setSliderPosition(1);
    }

    setSliderPosition(position: number) {
        this.sliderPosition = Math.max(1, Math.min(5, position));
        this.updateUI();
    }

    updateUI() {
        const sliderOptions = document.querySelectorAll('.slider-option');
        const sliderButton = document.getElementById('sliderHandle');

        // Update row blocks based on slider position
        sliderOptions.forEach((option, index) => {
            const optionElement = option as HTMLElement;
            if (index < this.sliderPosition) {
                optionElement.classList.add('active');
                optionElement.classList.remove('inactive');
            } else {
                optionElement.classList.remove('active');
                optionElement.classList.add('inactive');
            }
        });

        // Position the slider button
        if (sliderButton && sliderOptions.length > 0) {
            // Base position for first block (position 1)
            const basePosition = 66; // px - correct position for first block

            // Calculate the spacing between blocks
            // Assuming 5 blocks with equal spacing between centers
            const blockSpacing = 40; // px - adjust this based on actual block spacing

            // Calculate position for current slider position (1-5)
            const positionIndex = this.sliderPosition - 1; // 0-4
            const leftPosition = basePosition + (positionIndex * blockSpacing);

            sliderButton.style.left = `${leftPosition}px`;
        }
    }

    addEventListeners() {
        const sliderButton = document.getElementById('sliderHandle');
        const sliderContainer = document.querySelector('.row-center-blocks');

        // Drag events on the slider button
        sliderButton?.addEventListener('mousedown', (e) => this.startDrag(e));
        document.addEventListener('mousemove', (e) => this.handleDrag(e));
        document.addEventListener('mouseup', () => this.endDrag());

        // Touch events for mobile
        sliderButton?.addEventListener('touchstart', (e) => this.startDrag(e));
        document.addEventListener('touchmove', (e) => this.handleDrag(e));
        document.addEventListener('touchend', () => this.endDrag());

        // Click on container to move slider to that position
        sliderContainer?.addEventListener('click', (e) => {
            if (e.target === sliderButton || sliderButton?.contains(e.target as Node)) {
                return; // Don't handle clicks on the button itself
            }

            const rect = sliderContainer.getBoundingClientRect();
            const relativeX = (e as MouseEvent).clientX - rect.left;
            const percentage = Math.max(0, Math.min(1, relativeX / rect.width));
            const position = Math.ceil(percentage * 5);
            this.setSliderPosition(position);
        });

        // Click on individual row blocks (slider options)
        const sliderOptions = document.querySelectorAll('.slider-option');
        sliderOptions.forEach((option, index) => {
            option.addEventListener('click', () => {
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

        const sliderContainer = document.querySelector('.row-center-blocks') as HTMLElement;
        const sliderButton = document.getElementById('sliderHandle') as HTMLElement;
        if (!sliderContainer || !sliderButton) return;

        const rect = sliderContainer.getBoundingClientRect();
        const clientX = e instanceof MouseEvent ? e.clientX : e.touches[0].clientX;
        const relativeX = clientX - rect.left;

        // Use the same positioning logic as updateUI
        const basePosition = 66; // px - position for first block
        const blockSpacing = 40; // px - spacing between blocks

        // Calculate which position this corresponds to
        // Find the closest position based on current drag position
        let closestPosition = 1;
        let minDistance = Math.abs(relativeX - basePosition);

        for (let i = 1; i <= 5; i++) {
            const expectedPosition = basePosition + ((i - 1) * blockSpacing);
            const distance = Math.abs(relativeX - expectedPosition);
            if (distance < minDistance) {
                minDistance = distance;
                closestPosition = i;
            }
        }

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
            <text class="row-label">Row</text>
            <div class="input-row">
                <div class="row-block-left">
                    <text class="row-block-text">40</text>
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
                    <text class="row-block-text">50</text>
                </div>
            </div>
        `;
    }
}