import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  DEFAULT_GAME_ID,
  ExaGamingSDK,
  LimboService,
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
import { TargetSelector } from "../../BetPanel/Limbo/TargetSelector";

/**
 * Limbo Game Adapter - Extends GamePlay component functionality for Limbo game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Follows the same pattern as KenoGameAdapter for consistency
 */
export class LimboGameAdapter {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private limboService: LimboService;
  private simpleIframeService: SimpleIframeService;
  private config: SimpleIframeConfig;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;
  private targetSelector?: TargetSelector; // Add this

  constructor(
    gamePlayComponent: GamePlayComponent,
    customConfig?: Partial<SimpleIframeConfig>,
    targetSelector?: TargetSelector // Add this parameter
  ) {
    this.gamePlayComponent = gamePlayComponent;
    this.targetSelector = targetSelector; // Store reference
    this.gameState = storeClass.getGame();
    this.gameId = gameIdG;
    this.gameConfig = getGameConfig(this.gameId);
    if (!this.gameConfig) {
      console.error(
        "[LimboGameAdapter] Game configuration not found for Limbo (ID: 56)"
      );
      throw new Error("Limbo game configuration not found");
    }
    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: this.gameConfig.iframeConfig.allowedOrigins,
    };
    this.config = { ...defaultConfig, ...customConfig };
    this.simpleIframeService = SimpleIframeService.getInstance(this.config);
  }

  /**
   * Initialize Limbo game with ExaGamingSDK
   */
  public async initializeLimboGame(): Promise<boolean> {
    try {
      if (!gameSDKV2) {
        console.error(
          "[LimboGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        );
        return false;
      }
      this.limboService = gameSDKV2;
      this.limboService.onBetResults().subscribe((data: any) => {
        this.sendToIframe("LIMBO_BET_PLACED", data);
        window.postMessage(
          {
            type: "LIMBO_BET_PLACED",
            data: data,
          },
          "*"
        );
      });
      // Listen for bet history events
      this.limboService.onBetHistory().subscribe((data: any) => {
        this.sendToIframe("LIMBO_BET_HISTORY", data);
      });
      // Listen for auto-bet events
      this.limboService.onAutoPlayResults().subscribe((data: any) => {
        this.sendToIframe("LIMBO_AUTO_BET_RESULT", data);
      });
      this.limboService.onAutoBetInit().subscribe((data: any) => {
        this.sendToIframe("LIMBO_AUTO_BET_INIT", data);
      });
      this.limboService.onAutoBetStopped().subscribe((data: any) => {
        this.sendToIframe("LIMBO_AUTO_BET_STOPPED", data);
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
      return true;
    } catch (error) {
      console.error(
        "[LimboGameAdapter] Failed to initialize limbo game:",
        error
      );
      return false;
    }
  }

  /**
   * Get bet history using limboService
   */
  public getBetHistory(): void {
    if (!this.limboService) {
      console.error("[LimboGameAdapter] limboService not available");
      return;
    }
    try {
      this.limboService.getBetHistory();
    } catch (error) {
      console.error("[LimboGameAdapter] Failed to get bet history:", error);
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
        "[LimboGameAdapter] Iframe not available for message:",
        type
      );
      return;
    }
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
