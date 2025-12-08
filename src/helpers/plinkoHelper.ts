/**
 * Get Plinko rows from DOM elements
 */
export const getPlinkoRows = (): number => {
  // The PlinkoRowsSelector updates this element with the current value
  const rowsElement = document.querySelector(
    ".plinko-row-block-left .plinko-row-block-text"
  ) as HTMLElement;
  if (rowsElement && rowsElement.textContent) {
    const rows = parseInt(rowsElement.textContent.trim());
    if (!isNaN(rows) && rows >= 8 && rows <= 16) {
      console.log(`[Helper] Plinko rows from DOM: ${rows}`);
      return rows;
    }
  }
  console.log("[Helper] Plinko rows: 8 (default)");
  return 8; // Default value
};

/**
 * Get Plinko risk level from DOM elements
 */
export const getPlinkoRiskLevel = (): number => {
  // The selected risk level is displayed in the dropdown trigger text
  const riskElement = document.querySelector(
    ".plinko-risk-selected"
  ) as HTMLElement;
  if (riskElement && riskElement.textContent) {
    const riskLevel = riskElement.textContent.trim();
    // Convert string risk level to numeric value
    switch (riskLevel) {
      case "Low":
        console.log(`[Helper] Plinko risk level from DOM: ${riskLevel} (1)`);
        return 1;
      case "Medium":
        console.log(`[Helper] Plinko risk level from DOM: ${riskLevel} (2)`);
        return 2;
      case "Hard":
        console.log(`[Helper] Plinko risk level from DOM: ${riskLevel} (3)`);
        return 3;
      default:
        console.log(`[Helper] Unknown risk level: ${riskLevel}, using Medium (2)`);
        return 2;
    }
  }
  
  console.log("[Helper] Plinko risk level: Medium (2) (default)");
  return 2; // Default value
};

/**
 * Get Plinko number of balls from DOM elements
 */
export const getPlinkoNumberOfBalls = (): number => {
  // The number of balls is displayed in the count display element
  const ballsElement = document.querySelector(
    ".plinko-no-of-balls-count-display"
  ) as HTMLElement;
  
  if (ballsElement && ballsElement.textContent) {
    const balls = parseInt(ballsElement.textContent.trim());
    if (!isNaN(balls) && balls > 0) {
      console.log(`[Helper] Plinko number of balls from DOM: ${balls}`);
      return balls;
    }
  }
  
  console.log("[Helper] Plinko number of balls: 1 (default)");
  return 1; // Default value
};
