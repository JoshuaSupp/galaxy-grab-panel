import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  DEFAULT_GAME_ID,
  DiceService,
  ExaGamingSDK,
  KenoService,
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
import {
  getDiceRollType,
  getDiceTargetNumber,
  storeDiceGameData,
} from "../../../../helpers/diceHelper";

/**
 * Dice Game Adapter - Extends GamePlay component functionality for Dice game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Follows the same pattern as TowerGameAdapter for consistency
 */
export class DiceGameAdapter {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private diceService: DiceService;
  private simpleIframeService: SimpleIframeService;
  private config: SimpleIframeConfig;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;
  private autoBetCallbacks: {
    onResult?: (result: any) => void;
    onInit?: (data: any) => void;
    onStopped?: (data: any) => void;
  } = {};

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
        "[DiceGameAdapter] Game configuration not found for Dice (ID: 58)"
      );
      throw new Error("Dice game configuration not found");
    }
    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: this.gameConfig.iframeConfig.allowedOrigins,
    };
    this.config = { ...defaultConfig, ...customConfig };
    this.simpleIframeService = SimpleIframeService.getInstance(this.config);
    this.setupSimpleMessageHandlers();
  }

  /**
   * Setup simple message handlers for Dice game actions
   */
  private setupSimpleMessageHandlers(): void {
    if (!this.simpleIframeService) return;

    this.simpleIframeService.onMessage(
      "DICE_PLACE_BET",
      (data: any, origin: string) => {
      }
    );

    this.simpleIframeService.onMessage(
      "DICE_GET_HISTORY",
      (data: any, origin: string) => {
        this.getBetHistory();
      }
    );

    // handler for DICE_TARGET_AND_ROLLTYPE message
    this.simpleIframeService.onMessage(
      "DICE_TARGET_AND_ROLLTYPE",
      (data: any, origin: string) => {
        if (data && data.data && data.data.rollType && data.data.targetNumber) {
          storeDiceGameData({
            rollType: data.data.rollType,
            targetNumber: data.data.targetNumber,
          });
        } else {
          console.error(
            "[DiceGameAdapter] Invalid dice data received from iframe:",
            data
          );
        }
      }
    );
  }

  /**
   * Initialize Dice game with ExaGamingSDK
   */
  public async initializeDiceGame(): Promise<boolean> {
    try {
      // Use the already initialized gameSDKV2 from websocket connection
      if (!gameSDKV2) {
        console.error(
          "[DiceGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        );
        return false;
      }
      this.diceService = gameSDKV2;

      // Listen for bet placement events
      this.diceService.onBetResults().subscribe((data: any) => {
        this.sendToIframe("DICE_BET_PLACED", data);
        window.postMessage(
          {
            type: "DICE_BET_PLACED",
            data: data,
          },
          "*"
        );
      });

      // Listen for bet history events
      this.diceService.onBetHistory().subscribe((data: any) => {
        this.sendToIframe("DICE_BET_HISTORY", data);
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
      this.setupAutoBetListeners();
      return true;
    } catch (error) {
      console.error("[DiceGameAdapter] Failed to initialize dice game:", error);
      return false;
    }
  }

  /**
   * Setup auto-bet listeners
   */
  private setupAutoBetListeners(): void {
    if (!this.diceService) {
      // console.warn(
      //   "[DiceGameAdapter] diceService not available for auto-bet listeners"
      // );
      return;
    }

    // Listen for auto-bet results
    this.diceService.onAutoPlayResults().subscribe((result: any) => {
      if (this.autoBetCallbacks.onResult) {
        this.autoBetCallbacks.onResult(result);
      }
      this.sendToIframe("DICE_AUTO_BET_RESULT", result);
    });
    this.diceService.onAutoBetInit().subscribe((data: any) => {
      if (this.autoBetCallbacks.onInit) {
        this.autoBetCallbacks.onInit(data);
      }
      this.sendToIframe("DICE_AUTO_BET_INIT", data);
    });

    // Listen for auto-bet stopped
    this.diceService.onAutoBetStopped().subscribe((data: any) => {
      if (this.autoBetCallbacks.onStopped) {
        this.autoBetCallbacks.onStopped(data);
      }
      this.sendToIframe("DICE_AUTO_BET_STOPPED", data);
    });
  }

  /**
   * Get bet history using kenoService
   */
  public getBetHistory(): void {
    if (!this.diceService) {
      console.error("[KenoGameAdapter] kenoService not available");
      return;
    }

    try {
      this.diceService.getBetHistory();
    } catch (error) {
      console.error("[KenoGameAdapter] Failed to get bet history:", error);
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
        "[DiceGameAdapter] Iframe not available for message:",
        type
      );
      return;
    }
    // using simple iframe service for communication
    this.simpleIframeService.sendToIframeService(iframe, { type, data });
    this.sendCurrentBalanceToIframe(data);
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
   * Update simple configuration
   */
  public updateConfig(newConfig: Partial<SimpleIframeConfig>): void {
    this.config = { ...this.config, ...newConfig };

    if (this.simpleIframeService) {
      this.simpleIframeService.updateConfig({
        allowedOrigins: newConfig.allowedOrigins,
      });
    }
  }

  /**
   * Get validation status
   */
  public getStatus(): {
    enabled: boolean;
    allowedOrigins: string[];
    registeredMessageTypes: string[];
  } {
    return {
      enabled: true,
      allowedOrigins: this.config.allowedOrigins,
      registeredMessageTypes:
        this.simpleIframeService.getRegisteredMessageTypes(),
    };
  }
}
