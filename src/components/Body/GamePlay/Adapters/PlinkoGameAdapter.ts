import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  DEFAULT_GAME_ID,
  ExaGamingSDK,
  PlinkoService,
} from "exagaming-integration-sdk";
import { gameSDKV2 } from "../../../../websocket";
import { authTokenG, gameIdG } from "../../../../index";
import {
  SimpleIframeService,
  SimpleIframeConfig,
} from "../../../../services/IframeService";
import {
  GameConfig,
  getGameConfig,
} from "../../../../helpers/gameConfigHelper";

/**
 * Plinko Game Adapter - Extends GamePlay component functionality for Plinko game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Follows the same pattern as other game adapters for consistency
 */
export class PlinkoGameAdapter {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private plinkoService: PlinkoService;
  private simpleIframeService: SimpleIframeService;
  private config: SimpleIframeConfig;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;

  constructor(
    gamePlayComponent: GamePlayComponent,
    customConfig?: Partial<SimpleIframeConfig>
  ) {
    this.gamePlayComponent = gamePlayComponent;
    this.gameState = storeClass.getGame();
    this.gameId = gameIdG;
    this.gameConfig = getGameConfig(this.gameId);
    if (!this.gameConfig) {
      console.error(
        "[PlinkoGameAdapter] Game configuration not found for Plinko"
      );
      throw new Error("Plinko game configuration not found");
    }
    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: this.gameConfig.iframeConfig.allowedOrigins,
    };
    this.config = { ...defaultConfig, ...customConfig };
    this.simpleIframeService = SimpleIframeService.getInstance(this.config);
    this.setupSimpleMessageHandlers();
  }

  private setupSimpleMessageHandlers(): void {
    this.simpleIframeService.onMessage(
      "PLINKO_PLACE_BET",
      (data: any, origin: string) => {
        this.placePlinkoBetValidation(
          data.betAmount,
          data.numberOfBalls,
          data.riskLevel,
          data.rows
        );
      }
    );

    this.simpleIframeService.onMessage(
      "PLINKO_GET_HISTORY",
      (data: any, origin: string) => {
        this.getBetHistory();
      }
    );
  }

  /**
   * Initialize the Plinko game adapter
   * Sets up SDK connection and validates configuration
   */
  public async initializePlinkoGame(): Promise<boolean> {
    try {
      if (this.isInitialized) {
        return true;
      }
      // Use the already initialized gameSDKV2 from websocket connection
      if (!gameSDKV2) {
        console.error(
          "[PlinkoGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        );
        return false;
      }
      this.plinkoService = gameSDKV2;

      // Listen for bet placement events
      this.plinkoService.onBetResults().subscribe((data: any) => {
        this.sendToIframe("PLINKO_BET_PLACED", data);
        window.postMessage(
          {
            type: "PLINKO_BET_PLACED",
            data: data,
          },
          "*"
        );
      });

      // Listen for bet history events
      this.plinkoService.onBetHistory().subscribe((data: any) => {
        this.sendToIframe("PLINKO_BET_HISTORY", data);
      });

      storeClass.onPlayerBalanceChange((balance: any) => {
        const config = storeClass.getConfig();
        const player = storeClass.getPlayer();
        const currencyCode = config?.currencyCode;
        if (currencyCode && player.userId) {
          const balanceData = {
            balance: balance,
            currencyCode: currencyCode,
          };
          this.sendToIframe("PLAYER_BALANCE_UPDATED", balanceData);
        }
      });

      this.isInitialized = true;
      console.log("[PlinkoGameAdapter] Plinko game initialized successfully");
      return true;
    } catch (error) {
      console.error("[PlinkoGameAdapter] Failed to initialize:", error);
      this.isInitialized = false;
      return false;
    }
  }

  /**
   * Validate and place a plinko bet
   * Uses PlinkoService for bet placement
   */
  public placePlinkoBetValidation(
    betAmount: number,
    numberOfBalls: number,
    riskLevel: number,
    rows: number
  ): void {
    if (!this.plinkoService) {
      console.error("[PlinkoGameAdapter] plinkoService not available");
      return;
    }
    // Validate input parameters
    if (typeof betAmount !== "number" || betAmount <= 0) {
      console.error("[PlinkoGameAdapter] Invalid bet amount:", betAmount);
      return;
    }
    if (typeof numberOfBalls !== "number" || numberOfBalls <= 0) {
      console.error(
        "[PlinkoGameAdapter] Invalid number of balls:",
        numberOfBalls
      );
      return;
    }
    if (typeof riskLevel !== "number" || riskLevel < 1 || riskLevel > 3) {
      console.error("[PlinkoGameAdapter] Invalid risk level:", riskLevel);
      return;
    }
    if (typeof rows !== "number" || rows < 8 || rows > 16) {
      console.error("[PlinkoGameAdapter] Invalid rows:", rows);
      return;
    }

    try {


      this.plinkoService.placeBet({
        betAmount,
        numberOfBalls,
        riskLevel: riskLevel as 1 | 2 | 3,
        rows: rows as 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16,
      });
    } catch (error) {
      console.error("[PlinkoGameAdapter] Bet validation failed:", error);
    }
  }

  /**
   * Get bet history for Plinko game
   */
  public getBetHistory(): void {
    if (!this.plinkoService) {
      console.error("[PlinkoGameAdapter] plinkoService not available");
      return;
    }

    try {
      this.plinkoService.getBetHistory();
      console.log("[PlinkoGameAdapter] Bet history request sent");
    } catch (error) {
      console.error("[PlinkoGameAdapter] Failed to get bet history:", error);
    }
  }

  /**
   * Send message to iframe with simple validation
   */
  private sendToIframe(type: string, data: any): void {
    const iframe = document.getElementById(
      "gameplayIframe"
    ) as HTMLIFrameElement;
    if (!iframe || !iframe.contentWindow) {
      console.error(
        "[PlinkoGameAdapter] Iframe not available for message:",
        type
      );
      return;
    }
    // using simple iframe service for communication
    this.simpleIframeService.sendToIframeService(iframe, { type, data });
    console.log(`[PlinkoGameAdapter] Message sent to iframe: ${type}`);
  }

  /**
   * Update adapter configuration
   */
  public updateConfig(newConfig: Partial<SimpleIframeConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.simpleIframeService.updateConfig(this.config);
  }

  /**
   * Get current adapter status
   */
  public getStatus(): {
    enabled: boolean;
    allowedOrigins: string[];
    registeredMessageTypes: string[];
  } {
    return {
      enabled: this.isInitialized,
      allowedOrigins: this.config.allowedOrigins,
      registeredMessageTypes:
        this.simpleIframeService.getRegisteredMessageTypes(),
    };
  }

  /**
   * Clean up resources
   */
  public destroy(): void {
    this.isInitialized = false;
    if (this.simpleIframeService) {
      this.simpleIframeService.destroy();
    }
    console.log("[PlinkoGameAdapter] Adapter destroyed");
  }

  /**
   * Initialize plinko game (alias for consistency)
   */
  public async plinkoGame(): Promise<boolean> {
    return await this.initializePlinkoGame();
  }

  /**
   * Start auto betting for plinko
   */
  public startAutoBet(payload: any): void {
    if (!this.plinkoService) {
      console.error(
        "[PlinkoGameAdapter] plinkoService not available for auto-betting"
      );
      return;
    }
    try {
      // Auto-bet would use the same placeBet method repeatedly
      console.log("[PlinkoGameAdapter] Auto-bet started:", payload);
    } catch (error) {
      console.error("[PlinkoGameAdapter] Failed to start auto-bet:", error);
    }
  }

  /**
   * Stop auto betting for plinko
   */
  public stopAutoBet(): void {
    if (!this.plinkoService) {
      console.error(
        "[PlinkoGameAdapter] plinkoService not available for stopping auto-bet"
      );
      return;
    }
    try {
      this.plinkoService.stopAutoBet();
      console.log("[PlinkoGameAdapter] Auto-bet stop requested");
    } catch (error) {
      console.error("[PlinkoGameAdapter] Failed to stop auto-bet:", error);
    }
  }
}
