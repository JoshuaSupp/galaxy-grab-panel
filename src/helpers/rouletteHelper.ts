let lastSelectedRouletteBetType: string = "RED"; 
/**
 * Get Roulette selected bet type (RED, BLACK, or GREEN)
 */
export const getRouletteSelectedBetType = (): string => {
  // Check which roulette button is active/selected
  const redButton = document.querySelector(
    ".roulette-red-button.active"
  ) as HTMLElement;
  const blackButton = document.querySelector(
    ".roulette-black-button.active"
  ) as HTMLElement;
  const greenButton = document.querySelector(
    ".roulette-green-button.active"
  ) as HTMLElement;

  if (redButton) {
    lastSelectedRouletteBetType = "RED";
    console.log("[Helper] Roulette bet type: RED");
    return "RED";
  } else if (blackButton) {
    lastSelectedRouletteBetType = "BLACK";
    console.log("[Helper] Roulette bet type: BLACK");
    return "BLACK";
  } else if (greenButton) {
    lastSelectedRouletteBetType = "GREEN";
    console.log("[Helper] Roulette bet type: GREEN");
    return "GREEN";
  }
  
  // For auto-betting, return the last selected type or default to RED
  console.log(`[Helper] Roulette bet type: ${lastSelectedRouletteBetType} - using stored/default`);
  return lastSelectedRouletteBetType;
};

/**
 * Set the roulette bet type programmatically
 */
export const setRouletteSelectedBetType = (betType: "RED" | "BLACK" | "GREEN"): void => {
  lastSelectedRouletteBetType = betType;
  console.log(`[Helper] Roulette bet type set to: ${betType}`);
};

/**
 * Get Roulette selected bet data based on bet type
 */
export const getRouletteSelectedBetData = (): any => {
  const redButton = document.querySelector(
    ".roulette-red-button.active"
  ) as HTMLElement;
  const blackButton = document.querySelector(
    ".roulette-black-button.active"
  ) as HTMLElement;
  const greenButton = document.querySelector(
    ".roulette-green-button.active"
  ) as HTMLElement;
  if (redButton) {
    return { color: "red" };
  } else if (blackButton) {
    return { color: "black" };
  } else if (greenButton) {
    return { number: 0 }; // Green is typically 0 in roulette
  }
  // Default to red
  return { color: "red" };
};
