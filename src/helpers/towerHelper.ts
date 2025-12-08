import { SimpleIframeService, SimpleIframeConfig } from "../services/IframeService";
import { getGameConfig } from "./gameConfigHelper";

/**
 * Get Tower risk level from DOM
 */
export const getTowerRiskLevel = (): number => {
  const dropdownText = document.querySelector(".dropdown-text-content-text");
  if (dropdownText) {
    const selectedText = dropdownText.textContent?.toLowerCase() || "low";
    const riskLevelMap: Record<string, number> = {
      low: 0,
      medium: 1,
      hard: 2,
      extreme: 3,
      nightmare: 4,
    };
    return riskLevelMap[selectedText] || 0;
  }
  return 0; // Default to low
};

// Export the towerSelectedBlocks so it can be imported in helper.ts
export let towerSelectedBlocks: Array<{ rowNumber: number; columnNumber: number }> = [];

export const initializeIframeMessageHandler = () => {
  // Use game config for Tower game (gameId: '55')
  const gameConfig = getGameConfig('55');
  const defaultConfig: SimpleIframeConfig = {
    allowedOrigins: gameConfig?.iframeConfig.allowedOrigins || ['*'],
  };
  const simpleIframeService = SimpleIframeService.getInstance(defaultConfig);
  
  simpleIframeService.onMessage(
    "TOWER_OPEN_ALL_BLOCKS",
    (data: any, origin: string) => {
      console.log(`[TowerHelper] TOWER_OPEN_ALL_BLOCKS from ${origin}:`, data);
      
      if (data.data && Array.isArray(data.data.selectedBlocks)) {
        // Transform array of numbers to array of block objects
        towerSelectedBlocks = data.data.selectedBlocks
          .map((columnNumber: number, index: number) => {
            // Skip invalid blocks (like -1)
            if (columnNumber < 0) return null;
            return {
              rowNumber: index + 1, // Row starts from 1
              columnNumber: columnNumber
            };
          })
          .filter((block: { rowNumber: number; columnNumber: number } | null): block is { rowNumber: number; columnNumber: number } => block !== null);
        
        console.log('[TowerHelper] Stored tower selected blocks:', towerSelectedBlocks);
      }
    }
  );
};

initializeIframeMessageHandler();