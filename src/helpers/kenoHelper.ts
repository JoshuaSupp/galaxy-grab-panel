// Store for Keno game data from KENO_SELECTED_NUMBERS_CHANGED
let storedKenoGameData: {
  selectedNumbers: number[];
  selectedCount: number;
  maxSelections: number;
  canPlay: boolean;
} | null = null;

/**
 * Store Keno game data from KENO_SELECTED_NUMBERS_CHANGED message
 */
export const getKenoSelectedNumbers = (): number[] => {
  return storedKenoGameData?.selectedNumbers || [];
};

// Update the storeKenoGameData function to also update the export
export const storeKenoGameData = (data: {
  selectedNumbers?: number[];
  selectedCount?: number;
  maxSelections?: number;
  canPlay?: boolean;
}): void => {
  // Validate the data structure
  if (!data || typeof data !== "object") {
    console.error("[KenoHelper] Invalid data structure received:", data);
    return;
  }

  const selectedNumbers = data.selectedNumbers || [];
  const selectedCount = data.selectedCount || 0;
  const maxSelections = data.maxSelections || 10;
  const canPlay = data.canPlay !== undefined ? data.canPlay : false;

  const shouldPreserveNumbers = 
    storedKenoGameData && 
    storedKenoGameData.selectedNumbers.length > 0 && 
    selectedNumbers.length === 0 &&
    selectedCount === 0;
    
  storedKenoGameData = {
    selectedNumbers: shouldPreserveNumbers ? [...storedKenoGameData.selectedNumbers] : [...selectedNumbers],
    selectedCount: shouldPreserveNumbers ? storedKenoGameData.selectedCount : selectedCount,
    maxSelections,
    canPlay,
  };

  console.log("[KenoHelper] Stored Keno game data:", storedKenoGameData);
};

/**
 * Get stored selected numbers for bet placement
 */
export const getStoredKenoSelectedNumbers = (): number[] => {
  if (!storedKenoGameData || !storedKenoGameData.canPlay) {
    console.warn("[KenoHelper] No valid stored Keno data or cannot play");
    return [];
  }
  return storedKenoGameData.selectedNumbers;
};

/**
 * Get complete stored Keno game data
 */
export const getStoredKenoGameData = (): {
  selectedNumbers: number[];
  selectedCount: number;
  maxSelections: number;
  canPlay: boolean;
} | null => {
  return storedKenoGameData;
};

/**
 * Check if we can place a bet with stored data
 */
export const canPlaceKenobet = (): boolean => {
  return (
    storedKenoGameData !== null &&
    storedKenoGameData.canPlay &&
    storedKenoGameData.selectedNumbers.length > 0
  );
};

/**
 * Get Keno Numbers from iframe game instead of DOM
 */
export const getKenoSelectedNumberFromIframe = async (): Promise<number[]> => {
  if (canPlaceKenobet()) {
    console.log(
      "[KenoHelper] Using stored selected numbers:",
      storedKenoGameData!.selectedNumbers
    );
    return storedKenoGameData!.selectedNumbers;
  }

  try {
    const gameTypeManager = (window as any).gameTypeManager;
    if (!gameTypeManager) {
      console.error("[Helper] GameTypeManager not available");
      return [];
    }
    const kenoAdapter = gameTypeManager.getCurrentGameAdapter();
    if (
      !kenoAdapter ||
      typeof kenoAdapter.getSelectedNumbersFromIframe !== "function"
    ) {
      console.error("[Helper] KenoGameAdapter not available or method missing");
      return [];
    }
    const selectedNumbers = await kenoAdapter.getSelectedNumbersFromIframe();
    console.log(
      "[Helper] Received selected numbers from iframe:",
      selectedNumbers
    );
    return selectedNumbers.length > 0 ? selectedNumbers : [];
  } catch (error) {
    console.error(
      "[Helper] Error getting selected numbers from iframe:",
      error
    );
    return [];
  }
};
