import { gameIdG } from "../../../../index";
import { TowerGameAdapter } from "./TowerGameAdapter";
import { MinesGameAdapter } from "./MineGameAdapter";
import { KenoGameAdapter } from "./KenoGameAdapter";
import { GamePlayComponent } from "../index";
import { SimpleIframeConfig } from "../../../../services/IframeService";
import {
  getGameConfig,
  GameConfig,
} from "../../../../helpers/gameConfigHelper";
import { LimboGameAdapter } from "./LimboGameAdapter";
import { DiceGameAdapter } from "./DiceGameAdapter";
import { WheelGameAdapter } from "./WheelGameAdapter";
import { CrashGameAdapter } from "./CrashGameAdapter";
import { RouletteGameAdapter } from "./RouletteGameAdapter";
import { PlinkoGameAdapter } from "./PlinkoGameAdapter";
import {BillionaireGameAdapter} from './BillionaireGameAdapter'
import { CRASH_GAME_IDS } from "../../../../utils/constants";

export let gameSDK: any;
/**
 * GameTypeManager - Manages game type detection and adapter initialization
 * Coordinates between iframe, bet panel, and game adapters based on gameId
 */
export class GameTypeManager {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private towerGameAdapter?: TowerGameAdapter;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;
  private minesGameAdapter?: MinesGameAdapter;
  private kenoGameAdapter?: KenoGameAdapter;  
  private limboGameAdapter?: LimboGameAdapter;
  private diceGameAdapter?: DiceGameAdapter;
  private wheelGameAdapter?: WheelGameAdapter;
  private crashGameAdapter?: CrashGameAdapter;
  private rouletteGameAdapter?: RouletteGameAdapter;
  private plinkoGameAdapter?: PlinkoGameAdapter;
  private billionaireGameAdapter?: BillionaireGameAdapter;

  constructor(gamePlayComponent: GamePlayComponent) {
    this.gamePlayComponent = gamePlayComponent;
    this.gameId = gameIdG;
    this.gameConfig = getGameConfig(this.gameId);
  }

  public getCrashGameAdapter(): CrashGameAdapter | undefined {
    return this.crashGameAdapter;
  }

  /**
   * Initialize game adapter based on game type with simple validation
   */
  public async initializeGameAdapter(): Promise<boolean> {
    try {
      if (!this.gameConfig) {
        console.warn(
          "[GameTypeManager] No configuration found for game ID:",
          this.gameId
        );
        return false;
      }
      const simpleConfig: SimpleIframeConfig = this.gameConfig.iframeConfig;
      const AdapterClass = this.gameConfig.adapterClass;
      
      if (this.gameId === "30") {
        gameSDK = this.plinkoGameAdapter = new AdapterClass(
          this.gamePlayComponent,
          simpleConfig
        );
        const success = await this.plinkoGameAdapter.initializePlinkoGame();
        if (success) {
          this.isInitialized = true;
          return true;
        }
      } else if (this.gameId === "32") {
        gameSDK = this.minesGameAdapter = new AdapterClass(
          this.gamePlayComponent,
          simpleConfig
        );
        const success = await this.minesGameAdapter.initializeMinesGame();
        if (success) {
          this.isInitialized = true;
          return true;
        }
      } else if (this.gameId === "34") {
        gameSDK = this.wheelGameAdapter = new AdapterClass(
          this.gamePlayComponent,
          simpleConfig
        );
        const success = await this.wheelGameAdapter.initializeWheelGame();
        if (success) {
          this.isInitialized = true;
          return true;
        }
      } else if (this.gameId === "55") {
        // gameSDK = this.towerGameAdapter = new AdapterClass(
        //   this.gamePlayComponent,
        //   simpleConfig
        // );
        this.towerGameAdapter = TowerGameAdapter.getInstance(this.gamePlayComponent);
        this.towerGameAdapter.initializeTowerGame();
        if (this.towerGameAdapter) {
          this.isInitialized = true;
          return true;
        }
      } else if (this.gameId === "56") {
        gameSDK = this.limboGameAdapter = new AdapterClass(
          this.gamePlayComponent,
          simpleConfig
        );
        const success = await this.limboGameAdapter.initializeLimboGame();
        if (success) {
          this.isInitialized = true;
          return true;
        }
      } else if (this.gameId === "57") {
        gameSDK = this.diceGameAdapter = new AdapterClass(
          this.gamePlayComponent,
          simpleConfig
        );
        const success = await this.diceGameAdapter.initializeDiceGame();
        if (success) {
          this.isInitialized = true;
          return true;
        }
      } else if (this.gameId === "58") {
        gameSDK = this.kenoGameAdapter = new AdapterClass(
          this.gamePlayComponent,
          simpleConfig
        );
        const success = await this.kenoGameAdapter.initializeKenoGame();
        if (success) {
          this.isInitialized = true;
          return true;
        }
      } else if (CRASH_GAME_IDS.includes(gameIdG)) {
        gameSDK = this.crashGameAdapter = new AdapterClass(
          this.gamePlayComponent,
          simpleConfig
        );
        const success = await this.crashGameAdapter.initializeCrashGame();
        if (success) {
          this.isInitialized = true;
          return true;
        }
      } else if (this.gameId === "71") {
        gameSDK = this.rouletteGameAdapter = new AdapterClass(
          this.gamePlayComponent,
          simpleConfig
        );
        const success = await this.rouletteGameAdapter.initializeRouletteGame();
        if (success) {
          this.isInitialized = true;
          return true;
        }
      } else if (this.gameId === "76") {
        gameSDK = this.billionaireGameAdapter = new AdapterClass(
          this.gamePlayComponent,
          simpleConfig
        );
        const success = await this.billionaireGameAdapter.initializeBillionaireGame();
        if (success) {
          this.isInitialized = true;
          return true;
        }
      }
      console.error(
        `[GameTypeManager] Failed to initialize ${this.gameConfig.gameName} game adapter`
      );
      return false;
    } 
    catch (error) {
      console.error(
        "[GameTypeManager] Failed to initialize game adapter:",
        error
      );
      return false;
    }
  }


  /**
   * Validate if a bet action is allowed for the current game type
   */
  public validateBetAction(action: string): boolean {
    if (!this.isInitialized) {
      console.error("[GameTypeManager] Game adapter not initialized");
      return false;
    }
    if (this.gameId === "55") {
      const validTowerActions = [
        "place_bet",
        "open_block",
        "cash_out",
        "cancel_bet",
      ];
      return validTowerActions.includes(action);
    } else if (this.gameId === "32") {
      const validMinesActions = [
        "place_bet",
        "open_tile",
        "cash_out",
        "cancel_bet",
      ];
      return validMinesActions.includes(action);
    } else if (this.gameId === "58") {
      const validKenoActions = [
        "place_bet",
      ];
      return validKenoActions.includes(action);
    } else if (this.gameId === "56") {
      const validLimboActions = [
        "place_bet",
      ];
      return validLimboActions.includes(action);
    } else if (this.gameId === "57") {
      const validDiceActions = [
        "place_bet",
      ];
      return validDiceActions.includes(action);
    } else if (this.gameId === "34") {
      const validWheelActions = [
        "place_bet",
      ];
      return validWheelActions.includes(action);
    } else if (this.gameId === "70") {
      // Add this case for Crash game
      const validCrashActions = [
        "place_bet",
        "cash_out",
        "cancel_bet",
      ];
      return validCrashActions.includes(action);
    } else if (CRASH_GAME_IDS.includes(gameIdG)) {
      const validCrashActions = [
        "place_bet",
        "cash_out",
        "cancel_bet",
      ];
      return validCrashActions.includes(action);
    } else if (this.gameId === "71") {
      const validRouletteActions = [
        "place_bet",
      ];
      return validRouletteActions.includes(action);
    } else if (this.gameId === "30") {
      const validPlinkoActions = [
        "place_bet",
      ];
      return validPlinkoActions.includes(action);
    } 
    return false;
  }

  /**
   * Check if the game adapter is initialized
   */
  public isGameInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Get the appropriate iframe URL for the current game type
   */
  public getGameIframeUrl(): string | null {
    return this.gameConfig?.iframeUrl;
  }

  /**
   * Update iframe for the current game type with onload handler
   */
  public updateIframeForGame(): void {
    const iframe = document.getElementById(
      "gameplayIframe"
    ) as HTMLIFrameElement;
    if (!iframe) {
      console.error("[GameTypeManager] Iframe not found");
      return;
    }
    const gameUrl = this.getGameIframeUrl();
    if (gameUrl) {
      iframe.onload = () => {
        this.initializeSDKListenersAfterIframeLoad();
      };
      iframe.onerror = () => {
        console.error("[GameTypeManager] Iframe failed to load");
      };
      iframe.src = gameUrl;
    } else {
    }
  }

  /**
   * Initialize SDK listeners after iframe has loaded
   */
  private async initializeSDKListenersAfterIframeLoad(): Promise<void> {
    try {
      const currentAdapter = this.getCurrentGameAdapter();
      if (currentAdapter) {
        if ('setupSDKListeners' in currentAdapter) {
          await (currentAdapter as any).setupSDKListeners();
        }
      }
      this.gamePlayComponent.handleGameplayReady();
    } catch (error) {
      console.error("[GameTypeManager] Error initializing SDK listeners:", error);
    }
  }
  
  /**
   * Get the current game adapter
   */
  public getCurrentGameAdapter(): TowerGameAdapter | MinesGameAdapter | KenoGameAdapter | LimboGameAdapter | DiceGameAdapter | WheelGameAdapter | CrashGameAdapter | RouletteGameAdapter | PlinkoGameAdapter | null {
    if (this.gameId === "55") {
      return this.towerGameAdapter || null;
    } else if (this.gameId === "32") {
      return this.minesGameAdapter || null;
    } else if (this.gameId === "58") {
      return this.kenoGameAdapter || null;
    } else if (this.gameId === "56") {
      return this.limboGameAdapter || null;
    } else if (this.gameId === "57") {
      return this.diceGameAdapter || null;
    } else if (this.gameId === "34") {
      return this.wheelGameAdapter || null;
    } else if (CRASH_GAME_IDS.includes(gameIdG)) {
      return this.crashGameAdapter || null;
    } else if (this.gameId === "71") {
      return this.rouletteGameAdapter || null;
    } else if (this.gameId === "30") {
      return this.plinkoGameAdapter || null;
    }
    return null;
  }

}
