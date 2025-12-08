import { getTranslation } from "./helper";

/**
 * Get Wheel Segments from DOM and convert to segmentCount expected by WheelService
 */
export const getWheelSegments = (): 10 | 20 | 30 | 40 | 50 => {
  const sliderHandle = document.getElementById("sliderHandle") as HTMLElement;
  const sliderOptions = document.querySelectorAll(".slider-option");

  if (sliderHandle && sliderOptions.length > 0) {
    // Count active slider options to determine current position
    let activeCount = 0;
    sliderOptions.forEach((option) => {
      if (option.classList.contains("active")) {
        activeCount++;
      }
    });
    // Map slider position (1-5) to segmentCount values (10, 20, 30, 40, 50)
    const segmentCountMap: Record<number, 10 | 20 | 30 | 40 | 50> = {
      1: 10,
      2: 20,
      3: 30,
      4: 40,
      5: 50,
    };

    const position = Math.max(1, Math.min(5, activeCount));
    return segmentCountMap[position];
  }

  console.warn("[Helper] Wheel segments element not found, using default 10");
  return 10;
};

/**
 * Get Wheel Risk Level from DOM and convert to numeric value expected by WheelService
 */
export const getWheelRiskLevel = (): 1 | 2 | 3 => {
  const riskDropdown = document.querySelector(
    ".wheel-risk-selector"  
  );
  const selectedText = riskDropdown?.querySelector(
    ".wheel-risk-selected" 
  ) as HTMLElement;
  if (selectedText) {
    const riskText = selectedText.textContent?.trim();
    // Map risk level strings to numeric values expected by WheelService
    if (riskText === getTranslation("Medium") || riskText === "Medium") {
      return 2;
    } else if (riskText === getTranslation("Hard") || riskText === "Hard") {
      return 3;
    }
    return 1;
  }
  console.warn(
    "[Helper] Wheel risk level element not found, using default 1 (Low)"
  );
  return 1;
};


/**
 * Get Wheel Segment Count from DOM
 */
export const getWheelSegmentCount = (): 10 | 20 | 30 | 40 | 50 => {
  const sliderHandle = document.getElementById("sliderHandle") as HTMLElement;
  const sliderOptions = document.querySelectorAll(".slider-option");
  if (sliderHandle && sliderOptions.length > 0) {
    // Count active slider options to determine current position
    let activeCount = 0;
    sliderOptions.forEach((option) => {
      if (option.classList.contains("active")) {
        activeCount++;
      }
    });
    // Map slider position (1-5) to segmentCount values (10, 20, 30, 40, 50)
    const segmentCountMap: Record<number, 10 | 20 | 30 | 40 | 50> = {
      1: 10,
      2: 20,
      3: 30,
      4: 40,
      5: 50,
    };
    const position = Math.max(1, Math.min(5, activeCount));
    return segmentCountMap[position];
  }
  console.warn("[Helper] Wheel segment count element not found, using default 10");
  return 10;
};