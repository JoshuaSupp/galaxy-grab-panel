import { SimpleIframeService, SimpleIframeConfig } from "../services/IframeService";
import { getGameConfig } from "./gameConfigHelper";

/**
 * Get Mine count from DOM
 */
export const getMineCount = (): number => {
  const mineCountDisplay = document.querySelector(".mine-count-right");
  if (mineCountDisplay) {
    const count = parseInt(mineCountDisplay.textContent || "1");
    return isNaN(count) ? 1 : count;
  }
  return 1;
};
export let mineSelectedBlocks: number[] = [];

export const initializeIframeMessageHandler = () => {
  const gameConfig = getGameConfig('32');
  const defaultConfig: SimpleIframeConfig = {
    allowedOrigins: gameConfig?.iframeConfig.allowedOrigins || ['*'],
  };
  const simpleIframeService = SimpleIframeService.getInstance(defaultConfig);
  
  simpleIframeService.onMessage(
    "MINES_OPEN_ALL_BLOCKS",
    (data: any, origin: string) => {
      mineSelectedBlocks = data.data.tilesNumber;
    }
  );
};

initializeIframeMessageHandler();


