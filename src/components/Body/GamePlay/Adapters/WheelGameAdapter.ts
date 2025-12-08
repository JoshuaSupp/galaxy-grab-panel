import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  DEFAULT_GAME_ID,
  DiceService,
  ExaGamingSDK,
  KenoService,
  WheelService,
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
 * Wheel Game Adapter - Extends GamePlay component functionality for Wheel game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Follows the same pattern as other game adapters for consistency
 */
export class WheelGameAdapter {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private wheelService: WheelService;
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
        "[WheelGameAdapter] Game configuration not found for Wheel (ID: 34)"
      );
      throw new Error("Wheel game configuration not found");
    }
    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: this.gameConfig.iframeConfig.allowedOrigins,
    };
    this.config = { ...defaultConfig, ...customConfig };
    this.simpleIframeService = SimpleIframeService.getInstance(this.config);
    console.log(
      "[WheelGameAdapter] Initialized with configuration from gameConfigHelper"
    );
  }

  /**
   * Initialize Wheel game with ExaGamingSDK
   */
  public async initializeWheelGame(): Promise<boolean> {
    try {
      console.log("[WheelGameAdapter] Initializing Wheel game...");
      if (!gameSDKV2) {
        console.error(
          "[WheelGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        );
        return false;
      }
      this.wheelService = gameSDKV2;
      this.wheelService.onBetResults().subscribe((data: any) => {
        console.log("[WheelGameAdapter] Bet placed:", data);
        this.sendToIframe("WHEEL_BET_PLACED", data);
        window.postMessage(
          {
            type: "WHEEL_BET_PLACED",
            data: data,
          },
          "*"
        );
      });

      // Listen for bet history events
      this.wheelService.onBetHistory().subscribe((data: any) => {
        console.log("[WheelGameAdapter] Bet history:", data);
        this.sendToIframe("WHEEL_BET_HISTORY", data);
      });

      // Listen for auto-bet events
      this.wheelService.onAutoPlayResults().subscribe((data: any) => {
        console.log("[WheelGameAdapter] Auto-bet result:", data);
        this.sendToIframe("WHEEL_AUTO_BET_RESULT", data);
      });
      this.wheelService.onAutoBetInit().subscribe((data: any) => {
        console.log("[WheelGameAdapter] Auto-bet initialized:", data);
        this.sendToIframe("WHEEL_AUTO_BET_INIT", data);
      });
      this.wheelService.onAutoBetStopped().subscribe((data: any) => {
        console.log("[WheelGameAdapter] Auto-bet stopped:", data);
        this.sendToIframe("WHEEL_AUTO_BET_STOPPED", data);
      });
      // Add balance change listener
      storeClass.onPlayerBalanceChange((data: number) => {
        const config = storeClass.getConfig();
        const player = storeClass.getPlayer();
        const currencyCode = config?.currencyCode;
        if (currencyCode && player.userId) {
          const balanceData = {
            balance: data,
            currencyCode: currencyCode,
          };
          console.log("[WheelGameAdapter] Player balance changed:", balanceData);
          this.sendToIframe("PLAYER_BALANCE_UPDATED", balanceData);
          window.postMessage(
            {
              type: "PLAYER_BALANCE_UPDATED",
              data: balanceData,
            },
            "*"
          );
        }
      });
      console.log("[WheelGameAdapter] Wheel game initialized successfully");
      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error(
        "[WheelGameAdapter] Failed to initialize wheel game:",
        error
      );
      return false;
    }
  }

  /**
   * Get bet history using wheelService
   */
  public getBetHistory(): void {
    if (!this.wheelService) {
      console.error("[WheelGameAdapter] wheelService not available");
      return;
    }
    try {
      this.wheelService.getBetHistory();
      console.log("[WheelGameAdapter] Bet history request sent");
    } catch (error) {
      console.error("[WheelGameAdapter] Failed to get bet history:", error);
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
        "[WheelGameAdapter] Iframe not available for message:",
        type
      );
      return;
    }
    this.simpleIframeService.sendToIframeService(iframe, { type, data });
    this.sendCurrentBalanceToIframe(data);
    console.log(`[WheelGameAdapter] Message sent to iframe: ${type}`);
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
          console.log("balanceData",balanceData)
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

  /**
   * Cleanup resources
   */
  public destroy(): void {
    if (this.simpleIframeService) {
      this.simpleIframeService.destroy();
    }
    console.log("[WheelGameAdapter] Adapter destroyed");
  }

  /**
   * Legacy method for backward compatibility
   */
  public async wheelGame(): Promise<boolean> {
    return this.initializeWheelGame();
  }

  /**
   * Start auto-bet with payload
   */
  public startAutoBet(payload: any): void {
    if (!this.wheelService) {
      console.error(
        "[WheelGameAdapter] wheelService not available for auto-betting"
      );
      return;
    }
    try {
      this.wheelService.placeAutoBet(payload);
      console.log("[WheelGameAdapter] Auto-bet started:", payload);
    } catch (error) {
      console.error("[WheelGameAdapter] Failed to start auto-bet:", error);
    }
  }

  /**
   * Stop auto-bet
   */
  public stopAutoBet(): void {
    if (!this.wheelService) {
      console.error(
        "[WheelGameAdapter] wheelService not available for stopping auto-bet"
      );
      return;
    }
    try {
      this.wheelService.stopAutoBet();
      console.log("[WheelGameAdapter] Auto-bet stop requested");
    } catch (error) {
      console.error("[WheelGameAdapter] Failed to stop auto-bet:", error);
    }
  }
}
