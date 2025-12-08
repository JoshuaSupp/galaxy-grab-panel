/**
 * Get Dice Roll Type from DOM
 */
export const getDiceRollType = (): "over" | "under" => {
  const rollToggleButton = document.querySelector(
    ".roll-toggle-button"
  ) as HTMLElement;
  if (rollToggleButton) {
    if (rollToggleButton.classList.contains("roll-toggle-over")) {
      return "over";
    } else if (rollToggleButton.classList.contains("roll-toggle-under")) {
      return "under";
    }
  }
  console.warn("[Helper] Roll type element not found, using default 'over'");
  return "over";
};

/**
 * Get Dice Target Number from DOM
 */
export const getDiceTargetNumber = (): number => {
  const targetNumberElement = document.querySelector(
    "#dice-roll"
  ) as HTMLInputElement;
  if (targetNumberElement) {
    const targetNumber = parseFloat(targetNumberElement.value);
    if (!isNaN(targetNumber) && targetNumber >= 1.01 && targetNumber <= 98.99) {
      return targetNumber;
    }
  }
  console.warn(
    "[Helper] Target number element not found or invalid, using default 25"
  );
  return;
};

let storedDiceGameData: {
  rollType: string;
  targetNumber: number;
} | null = null;

export const storeDiceGameData = (data: {
  rollType?: string;
  targetNumber?: number;
}): void => {
  if (!data || typeof data !== "object") {
    console.error("[DiceHelper] Invalid data structure received:", data);
    return;
  }
  const rollType = data.rollType;
  const targetNumber = data.targetNumber;
  storedDiceGameData = {
    rollType,
    targetNumber,
  };
  console.log("[DiceHelper] Stored Dice game data:", storedDiceGameData);
};

export const getStoredDiceTargetNumber = (): number => {
  return storedDiceGameData?.targetNumber;
};

export const getStoredDiceRollType = (): string => {
  return storedDiceGameData?.rollType;
};

export const getDiceTargetNumberFromIframe = async (): Promise<number> => {
  const storedValue = getStoredDiceTargetNumber();
  if (storedValue !== undefined && storedValue !== null) {
    return storedValue >= 1.01 && storedValue <= 98.99 ? storedValue : 25;
  }

  try {
    const gameTypeManager = (window as any).gameTypeManager;
    const diceAdapter = gameTypeManager.getCurrentGameAdapter();
    const targetNumber = await diceAdapter.getTargetNumberFromIframe();
    return targetNumber >= 1.01 && targetNumber <= 98.99 ? targetNumber : 25;
  } catch (error) {
    console.error(
      "[DiceHelper] Error getting target number from iframe:",
      error
    );
    return 0;
  }
};

export const getDiceRollTypeFromIframe = async (): Promise<string> => {
  const storedValue = getStoredDiceRollType();
  if (storedValue !== undefined && storedValue !== null) {
    return storedValue === 'over' || storedValue === 'under' ? storedValue : 'over';
  }
  try {
    const gameTypeManager = (window as any).gameTypeManager;
    const diceAdapter = gameTypeManager.getCurrentGameAdapter();
    const rollType = await diceAdapter.getRollTypeFromIframe();
    return rollType === 'over' || rollType === 'under' ? rollType : 'over';
  } catch (error) {
    console.error(
      "[DiceHelper] Error getting roll type from iframe:",
      error
    );
    return 'over';
  }
};


