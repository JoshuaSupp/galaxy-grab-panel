import { DEFAULT_GAME_ID, ExaGamingSDK } from "exagaming-integration-sdk";
import { hideLoader } from "../components/Modals/components/Loading";
import { Body, hideLoadingScreen } from "../components/Body";
import { gameIdG } from "../index";
import { Tradeblazer } from "../mocks/tradeblazer-sdk";
import { PackageHandler } from "../pkg/index";
import { AuthService } from "../services/AuthService";
import { storeClass } from "../classes/GamePlay"; 
import { showNetworkLostToast } from "../components/Toast";
import { getTranslatedText, initializeTranslation } from "../helpers/translationHelper";


export let gameSDKV2: any;
export let gameSDKOLD: Tradeblazer;
export let playerUsername: string | null = null

export class Websocket {
  private static isInitialized = false;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 2;
  private bodyInstance: Body | null = null;
  private showSpinner: boolean;
  private hiddenDisconnectTimer: number | null = null;
  private gameCanStart = false;
  private configReceived = false;
  private gameStartTimeout: number | null = null;

  constructor() {
    // Simplified constructor - only ExaGamingSDK will be used
    this.setupVisibilityChangeHandler();
    this.setupNetworkStatusHandler();
    initializeTranslation();
  }

  setupNetworkStatusHandler() {
    window.addEventListener('offline', () => {
      this.disconnect(getTranslatedText("The Network Connection Lost"));
    });
  }

  async init() {
    if (!Websocket.isInitialized) {
      // console.log("[Websocket] Initializing ExaGamingSDK connection");
      await this.connect();
      Websocket.isInitialized = true;
    }
  }

  // Generate random credentials
  private generateRandomCredentials(): { username: string; password: string } {
    const randomSuffix = Math.floor(Math.random() * 10000);
    const username = `exa${randomSuffix}`;
    const password = "password";
    return { username, password };
  }

  private async fallbackLogin(): Promise<string> {
    try {
      const credentials = this.generateRandomCredentials();
      //console.log('[Websocket] No operatorUserToken found, attempting fallback login with:', credentials.username);
      const response = await fetch('http://10.255.254.44:3003/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      if (!response.ok) {
        throw new Error(`Fallback login failed: ${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      const operatorUserToken = data.operatorUserToken || data.token || data.authToken;  
      if (!operatorUserToken) {
        throw new Error('No operatorUserToken received from fallback login');
      }
      //console.log('[Websocket] Fallback login successful');
      return operatorUserToken;
    } catch (error) {
      console.error('[Websocket] Fallback login failed:', error);
      throw error;
    }
  }

  private validateConfigData(configData: any): boolean {
    const requiredKeys = [
      'player',
      'gameId', 
      'minOdds',
      'maxOdds',
      'minAutoRate',
      'isActive',
      'currencySettings'
    ];
    const requiredPlayerKeys = ['userId', 'balance'];
    const requiredCurrencyKeys = [
      'currencyCode',
      'currencyDecimals', 
      'minBet',
      'maxBet',
      'maxProfit'
    ];
    if (!configData || typeof configData !== 'object') {
      return false;
    }
    if (!configData.gameSettings || typeof configData.gameSettings !== 'object') {
      return false;
    }
    const gameSettings = configData.gameSettings;
    for (const key of requiredKeys) {
      if (!(key in gameSettings)) {
        return false;
      }
    }
    if (!gameSettings.player || typeof gameSettings.player !== 'object') {
      return false;
    }
    for (const key of requiredPlayerKeys) {
      if (!(key in gameSettings.player)) {
        return false;
      }
    }
    if (!gameSettings.currencySettings || typeof gameSettings.currencySettings !== 'object') {
      return false;
    }
    for (const key of requiredCurrencyKeys) {
      if (!(key in gameSettings.currencySettings)) {
        return false;
      }
    }
    return true;
  }

  private sendMessageToIframe(type: string, data: any = {}): void {
    const iframe = document.getElementById('gameplayIframe') as HTMLIFrameElement;
    //console.log(`[Websocket] Attempting to send message to iframe: ${type}`, { iframeFound: !!iframe, hasContentWindow: !!iframe?.contentWindow });
    
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({ type, ...data }, '*');
      //console.log(`[Websocket] Successfully sent message to gameplay iframe: ${type}`, data);
      if (type === 'GAME_STARTED') {
        const isAnimationOn = localStorage.getItem("animation") !== "false";
        iframe.contentWindow.postMessage({ 
          type: 'STOP_BACKGROUND', 
          data: !isAnimationOn 
        }, '*');
        // Mute audio initially - will be enabled when user clicks Start Button
        iframe.contentWindow.postMessage({ type: 'SOUND_TOGGLE', data: { setting: 'sound', enabled: false } }, '*');
        iframe.contentWindow.postMessage({ type: 'MUSIC_TOGGLE', data: { setting: 'music', enabled: false } }, '*');
      }
    } else {
      //console.warn(`[Websocket] Could not send message to iframe: ${type} - iframe not found or not loaded`);
      if (!iframe) {
        //console.warn('[Websocket] iframe element with id "gameplayIframe" not found in DOM');
      } else if (!iframe.contentWindow) {
        //console.warn('[Websocket] iframe found but contentWindow is not available - iframe may not be fully loaded');
      }
    }
  }


  private setupGameCanStartListener(): void {
    const queryParams = new URLSearchParams(window.location.search);
    const lang = queryParams.get('lang') || queryParams.get('Lang') || queryParams.get('language') || 'en';

    window.addEventListener('message', (event) => {
      //console.log("[Websocket] Received message from iframe:", event.data);
      if (event.data.type == 'GAME_CAN_START'){
          console.log("[Websocket] GAME_CAN_START received from iframe - processing...");
          this.gameCanStart = true;
          this.checkAndHideSpinner();
          this.sendMessageToIframe('GAME_STARTED', { timestamp: Date.now(), lang });
          // const tourService = TourService.getInstance();
          // tourService.checkAndStart();
      }
    });

    if (gameSDKV2 && typeof gameSDKV2.on === 'function') {
      gameSDKV2.on('GAME_CAN_START', () => {
        //console.log("[Websocket] GAME_CAN_START event received from SDK");
        this.gameCanStart = true;
        this.checkAndHideSpinner();
        this.sendMessageToIframe('GAME_STARTED', { timestamp: Date.now(), lang });
        // const tourService = TourService.getInstance();
        // tourService.checkAndStart();
      });
    }

    // Set a timeout fallback - if GAME_CAN_START doesn't arrive in 8 seconds, show the panel anyway
    // this.gameStartTimeout = window.setTimeout(() => {
    //   console.warn('[Websocket] GAME_CAN_START timeout reached - showing bet panel anyway');
    //   if (!this.gameCanStart) {
    //     this.gameCanStart = true;
    //     this.checkAndHideSpinner();
    //   }
    // }, 8000);

    // if (gameSDKV2 && typeof gameSDKV2.onConfig === 'function') {
    //   gameSDKV2.onConfig().subscribe((configData: any) => {
    //     if (this.validateConfigData(configData)) {
    //       this.configReceived = true;
    //       this.checkAndHideSpinner();
    //     }
    //   });
    // }
  }

  private checkAndHideSpinner(): void {
    if (this.gameCanStart) {
      this.hideSpinnerAndShowBetPanel();
    }
  }

  private hideSpinnerAndShowBetPanel(): void {
    if (this.gameStartTimeout) {
      clearTimeout(this.gameStartTimeout);
      this.gameStartTimeout = null;
    }
    this.hideGameLoadingOverlay();
    // if (this.bodyInstance) {
    //   this.bodyInstance.betPanel.attachEventListeners();
    // }
  }


  hideGameLoadingOverlay() {
    hideLoadingScreen();
    this.showSpinner = false;
  }


  // Connecting to ExaGamingSDK
  async connect() {
    try {
      const exaSDK = new ExaGamingSDK();
      const queryParams = new URLSearchParams(window.location.search);    
      let operatorUserToken = queryParams.get("authToken") || queryParams.get("token");
      if (!operatorUserToken) {
        operatorUserToken = await this.fallbackLogin();
      }
      
      const gameId = "3";
      const operatorId = queryParams.get("operator") || queryParams.get("Operator");
      const currencyCode = queryParams.get("currency") || queryParams.get("Currency");
      //const gameHub = process.env.GAME_HUB;
     // const gameHub = queryParams.get("gameHub") || process.env.GAME_HUB;
      // Validate required parameters
      if (!operatorUserToken) {
        throw new Error('Missing operatorUserToken (authToken or token parameter');
      }
      // if (!gameId) {
      //   throw new Error('Missing gameId parameter');
      // }
      if (!operatorId) {
        throw new Error('Missing operatorId parameter');
      }
      // debugger;

      const accessToken = await AuthService.login({
        operatorUserToken,
        gameId,
        operatorId,
        currencyCode,
      });
      console.log('[Websocket] Successfully obtained accessToken');

      const serverUrl = AuthService.getServerUrl();

      gameSDKV2 = exaSDK.init(
        serverUrl,
        accessToken,
        +gameId,
      );

      gameSDKV2.onConfig().subscribe((data: any) => {
        console.log("CRASH_CONFIG_UPDATED", data.gameSettings.player.username);
        const alias = data?.gameSettings?.player?.username ?? "";
        const avatar = data?.gameSettings?.player?.avatar ?? "0"
        playerUsername = alias;
        try {
          storeClass?.setPlayerUsername({ userAlias: alias, avatar });
        } catch (e) {
          //console.warn("[Websocket] storeClass not initialized yet, skipping setPlayerUsername");
        }
        if (!this.bodyInstance) {
          this.bodyInstance = new Body();
          this.bodyInstance.render();
          this.setupGameCanStartListener();
        }
      });
      this.isConnected = true;
      PackageHandler()
        .then(() => {
          // console.log("[Websocket] PackageHandler initialized successfully");
        })
        .catch((error) => {
          console.error(
            "[Websocket] PackageHandler initialization failed:",
            error
          );
        });

      // Removed eager Body rendering here; now happens after onConfig emits
      // this.bodyInstance = new Body();
      // this.bodyInstance.render();
      // this.setupGameCanStartListener();
      
    } catch (error) {
      console.error("[Websocket] Failed to connect to ExaGamingSDK:", error);
      this.isConnected = false;
      // Re-throw to allow caller to handle the error
      throw error;
    }
  }

  setupVisibilityChangeHandler() {
    const twoMinutesMs = 120000;
    const startHiddenTimer = () => {
      if (!document.hidden && document.visibilityState !== 'hidden') return;

      if (this.hiddenDisconnectTimer) {
        clearTimeout(this.hiddenDisconnectTimer);
      }
      this.hiddenDisconnectTimer = window.setTimeout(() => {
        if ((document.hidden || document.visibilityState === 'hidden') && this.isConnected) {
          this.disconnect();
        }
      }, twoMinutesMs);
    };

    const cancelHiddenTimer = () => {
      if (this.hiddenDisconnectTimer) {
        clearTimeout(this.hiddenDisconnectTimer);
        this.hiddenDisconnectTimer = null;
      }
    };

    const evaluateVisibility = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        startHiddenTimer();
        this.sendMessageToIframe('SOUND_TOGGLE', { setting: 'sound', enabled: false });
        this.sendMessageToIframe('MUSIC_TOGGLE', { setting: 'music', enabled: false });
        const iframe = document.getElementById('gameplayIframe') as HTMLIFrameElement;
        if (iframe && iframe.contentWindow) {
             iframe.contentWindow.postMessage({ type: 'SOUND_TOGGLE', data: { setting: 'sound', enabled: false } }, '*');
             iframe.contentWindow.postMessage({ type: 'MUSIC_TOGGLE', data: { setting: 'music', enabled: false } }, '*');
        }
      } else {
        cancelHiddenTimer();
        const isSoundOn = localStorage.getItem("sound") !== "false";
        const isMusicOn = localStorage.getItem("music") !== "false";
        this.sendMessageToIframe('SOUND_TOGGLE', { setting: 'sound', enabled: isSoundOn });
        this.sendMessageToIframe('MUSIC_TOGGLE', { setting: 'music', enabled: isMusicOn });
        const iframe = document.getElementById('gameplayIframe') as HTMLIFrameElement;
        if (iframe && iframe.contentWindow) {
             iframe.contentWindow.postMessage({ type: 'SOUND_TOGGLE', data: { setting: 'sound', enabled: isSoundOn } }, '*');
             iframe.contentWindow.postMessage({ type: 'MUSIC_TOGGLE', data: { setting: 'music', enabled: isMusicOn } }, '*');
        }
      }
    };
    document.addEventListener('visibilitychange', evaluateVisibility);
    window.addEventListener('pagehide', startHiddenTimer);
    window.addEventListener('pageshow', cancelHiddenTimer);
    evaluateVisibility();
  }

  private disconnect(reason: string = getTranslatedText("Disconnected due to inactivity")): void {
    if (this.hiddenDisconnectTimer) {
      clearTimeout(this.hiddenDisconnectTimer);
      this.hiddenDisconnectTimer = null;
    }
    if (this.gameStartTimeout) {
      clearTimeout(this.gameStartTimeout);
      this.gameStartTimeout = null;
    }
    if (!this.isConnected) return;
    try {
      if (typeof (gameSDKV2 as any)?.disconnect === 'function') {
        (gameSDKV2 as any).disconnect();
         showNetworkLostToast(reason, 7000);
      } 
    } catch (e) {
      //console.warn('[Websocket] SDK disconnect error:', e);
    } finally {
      this.isConnected = false;
    }
  }
}
