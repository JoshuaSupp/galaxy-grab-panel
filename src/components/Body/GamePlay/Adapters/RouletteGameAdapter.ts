import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  OriginalRouletteService,
  RouletteBetType,
  RouletteBetTypeEnum,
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
 * Roulette Game Adapter - Extends GamePlay component functionality for Roulette game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Follows the same pattern as other game adapters for consistency
 */
export class RouletteGameAdapter {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private rouletteService: OriginalRouletteService;
  private simpleIframeService: SimpleIframeService;
  private config: SimpleIframeConfig;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;
  private autoBetCallbacks: {
    onResult?: (result: any) => void;
    onInit?: (data: any) => void;
    onStopped?: (data: any) => void;
  } = {};
  private storedGameSpecificConfig: any = null;
  private configSubscription: any = null;
  private gameCanStartPending: boolean = false;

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
        "[RouletteGameAdapter] Game configuration not found for Roulette (ID: -71)"
      );
      throw new Error("Roulette game configuration not found");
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
      "ROULETTE_GET_HISTORY",
      (data: any, origin: string) => {
        console.log(
          `[RouletteGameAdapter] ROULETTE_GET_HISTORY from ${origin}:`,
          data
        );
        this.getBetHistory();
      }
    );

    this.simpleIframeService.onMessage(
      "ROULETTE_GAME_CAN_START",
      (data: any, origin: string) => {
        console.log(
          `[RouletteGameAdapter] ROULETTE_GAME_CAN_START from ${origin}:`,
          data
        );
        if (data.data.gameCanStart && this.rouletteService) {
          this.gameCanStartPending = true;
          this.processGameStart();
        }
      }
    );
  }

  private processGameStart(): void {
    if (this.storedGameSpecificConfig && this.gameCanStartPending) {
      this.sendToIframe("GAME_SPECIFIC_CONFIG", this.storedGameSpecificConfig);
      this.gameCanStartPending = false;
    } else if (this.gameCanStartPending) {
      setTimeout(() => this.processGameStart(), 100);
    }
  }

  /**
   * Store game specific configuration to send later when game can start
   */
  private sendGameConfigToIframe(): void {
    try {
      this.configSubscription = this.rouletteService.onConfig().subscribe((configData: any) => {
        if (configData && configData.gameSpecificConfig) {
          this.storedGameSpecificConfig = configData.gameSpecificConfig;
          if (this.gameCanStartPending) {
            this.processGameStart();
          }
        } else {
          console.warn("[RouletteGameAdapter] No gameSpecificConfig available to store");
        }
      });
    } catch (error) {
      console.error("[RouletteGameAdapter] Failed to store game specific config:", error);
    }
  }

  /**
   * Initialize the Roulette game adapter
   * Sets up SDK connection and validates configuration
   */
  public async initializeRouletteGame(): Promise<boolean> {
    try {
      if (this.isInitialized) {
        return true;
      }

      console.log("[RouletteGameAdapter] Initializing Roulette game...");

      // Use the already initialized gameSDKV2 from websocket connection
      if (!gameSDKV2) {
        console.error(
          "[RouletteGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        );
        return false;
      }

      this.rouletteService = gameSDKV2;

      // Listen for bet placement events
      this.rouletteService.onBetResults().subscribe((data: any) => {
        console.log("[RouletteGameAdapter] Bet placed:", data);
        this.sendToIframe("ROULETTE_BET_PLACED", data);
        window.postMessage(
          {
            type: "ROULETTE_BET_PLACED",
            data: data,
          },
          "*"
        );
      });

      // Listen for bet history events
      this.rouletteService.onBetHistory().subscribe((data: any) => {
        console.log("[RouletteGameAdapter] Bet history:", data);
        this.sendToIframe("ROULETTE_BET_HISTORY", data);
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


      this.setupAutoBetListeners();
      this.sendGameConfigToIframe();

      this.isInitialized = true;
      console.log(
        "[RouletteGameAdapter] Roulette game initialized successfully"
      );
      return true;
    } catch (error) {
      console.error("[RouletteGameAdapter] Failed to initialize:", error);
      this.isInitialized = false;
      return false;
    }
  }

  /**
   * Get bet history for Roulette game
   */
  public getBetHistory(): void {
    if (!this.rouletteService) {
      console.error("[RouletteGameAdapter] rouletteService not available");
      return;
    }

    try {
      this.rouletteService.getBetHistory();
      console.log("[RouletteGameAdapter] Bet history request sent");
    } catch (error) {
      console.error("[RouletteGameAdapter] Failed to get bet history:", error);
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
        "[RouletteGameAdapter] Iframe not available for message:",
        type
      );
      return;
    }
    // using simple iframe service for communication
    this.simpleIframeService.sendToIframeService(iframe, { type, data });
    this.sendCurrentBalanceToIframe(data);
    const message = { type, data };
    console.log("[RouletteGameAdapter] Complete iframe message:", message);
  }


     /**
   * Send current player balance to iframe
   */
  private sendCurrentBalanceToIframe(resultData?: any): void {
    try {
      let balance: number;
      let currencyCode: string;

      if (
        resultData &&
        resultData.player &&
        typeof resultData.player.balance === "number"
      ) {
        balance = resultData.player.balance;
        currencyCode = resultData.player.currency;

        const balanceData = {
          balance: balance,
          currencyCode: currencyCode,
        };

        const iframe = document.getElementById(
          "gameplayIframe"
        ) as HTMLIFrameElement;
        if (iframe && iframe.contentWindow) {
          this.simpleIframeService.sendToIframeService(iframe, {
            type: "PLAYER_BALANCE_UPDATED",
            data: balanceData,
          });
        }
      }
      // Remove the else block that causes delayed duplicate sending
    } catch (error) {
      console.error(
        "[TowerGameAdapter] Failed to send balance to iframe:",
        error
      );
    }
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
      registeredMessageTypes: ["roulette-bet-placed", "roulette-game-result"],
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
    console.log("[RouletteGameAdapter] Adapter destroyed");
  }

  /**
   * Initialize roulette game (alias for consistency)
   */
  public async rouletteGame(): Promise<boolean> {
    return await this.initializeRouletteGame();
  }

  /**
   * Start auto betting for roulette
   */
  public startAutoBet(payload: any): void {
    if (!this.rouletteService) {
      console.error(
        "[RouletteGameAdapter] rouletteService not available for auto-betting"
      );
      return;
    }
    try {
      this.rouletteService.placeAutoBet(payload);
      console.log("[RouletteGameAdapter] Auto-bet started:", payload);
    } catch (error) {
      console.error("[RouletteGameAdapter] Failed to start auto-bet:", error);
    }
  }

  /**
   * Stop auto betting for roulette
   */
  public stopAutoBet(): void {
    console.log("[RouletteGameAdapter] stopAutoBet called");
    console.log(
      "[RouletteGameAdapter] rouletteService available:",
      !!this.rouletteService
    );

    if (!this.rouletteService) {
      console.error(
        "[RouletteGameAdapter] rouletteService not available for stopping auto-bet"
      );
      return;
    }
    try {
      this.rouletteService.stopAutoBet();
      console.log("[RouletteGameAdapter] Auto-bet stop requested");
    } catch (error) {
      console.error("[RouletteGameAdapter] Failed to stop auto-bet:", error);
    }
  }

  /**
   * Setup auto-bet listeners
   */
  private setupAutoBetListeners(): void {
    if (!this.rouletteService) {
      console.warn(
        "[RouletteGameAdapter] rouletteService not available for auto-bet listeners"
      );
      return;
    }
    this.rouletteService.onRoundResults().subscribe((result: any) => {
      console.log("[RouletteGameAdapter] Auto-bet roundresult:", result);
      if (this.autoBetCallbacks.onResult) {
        this.autoBetCallbacks.onResult(result);
      }
      this.sendToIframe("ROULETTE_ROUND_RESULTS", result);
      console.log("ROULETTE_ROUND_RESULTS AUTO", result);
    });
    this.rouletteService.onAutoBetInit().subscribe((data: any) => {
      console.log("[RouletteGameAdapter] Auto-bet initialized:", data);
      if (this.autoBetCallbacks.onInit) {
        this.autoBetCallbacks.onInit(data);
      }
      this.sendToIframe("ROULETTE_AUTO_BET_INIT", data);
    });
    this.rouletteService.onAutoBetStopped().subscribe((data: any) => {
      console.log("[RouletteGameAdapter] Auto-bet stopped:", data);
      if (this.autoBetCallbacks.onStopped) {
        this.autoBetCallbacks.onStopped(data);
      }
      this.sendToIframe("ROULETTE_AUTO_BET_STOPPED", data);
    });
  }

  /**
   * Register auto-bet callbacks from BetButtons
   */
  public registerAutoBetCallbacks(callbacks: {
    onResult?: (result: any) => void;
    onInit?: (data: any) => void;
    onStopped?: (data: any) => void;
  }): void {
    this.autoBetCallbacks = { ...this.autoBetCallbacks, ...callbacks };
    console.log("[RouletteGameAdapter] Auto-bet callbacks registered");
  }
}
