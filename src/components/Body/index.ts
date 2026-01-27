import { storeClass } from "../../classes/GamePlay";
import {
  isRtl as gameRtl,
  getTranslation,
  updateClock,
  capitalizeFirstLetter,
} from "../../helpers/helper";
import { gameSDKV2 as gameSDK, playerUsername } from "../../websocket";
import { closeModal, createModal, showModal } from "../Modals";
import { buyInContent, handleBuyInModal } from "../Modals/components/BuyIn";
import {
  fairnessContent,
  fairnessEventListeners,
} from "../Modals/components/Fairness";
import { initializeTabs, roundsHistory } from "../Modals/components/History";
import { addEventListeners, InfoContent } from "../Modals/components/Info";
import { loadingContent } from "../Modals/components/Loading";
import {
  handleNickNameModal,
  nickNameContent,
} from "../Modals/components/Nickname";
import { closePointModal, pointContent } from "../Modals/components/Point";
import { BetPanel } from "./Bet";
import { OddsSelector } from "./BetPanel/OddSelector";
import { BetTable } from "./BetTable";
import { GamePlayComponent } from "./GamePlay";
import { renderChart } from "./GamePlay/staticChartHelpers/RenderChartHelper";
import { Tabs } from "./Tabs";
import { ToastNotification } from "../Toast";
import { PanelTable } from "./panelTable";
import { HamburgerMenu } from "./panelTable/hamburgerMenu";
import { UsernamePopup } from "./usernamePopup";
import { gameSDKV2 } from "../../websocket";
import { TourService } from "../../services/TourService";

export let gamePlayComponent: GamePlayComponent;
export let markerRef: { position: any };

let loadingStartTime = Date.now();
let progressInterval: any = null;

export const hideLoadingScreen = () => {
    const loadingContainer = document.getElementById("loadingContainer");
    if (loadingContainer) {
        const minLoadingTime = 1800;
        const elapsedTime = Date.now() - loadingStartTime;
        const remainingTime = Math.max(0, minLoadingTime - elapsedTime);
        
        const progressBar = document.getElementById("loadingProgressBar");
        if (progressBar) {
            progressBar.style.transition = "width 0.5s ease-out";
            progressBar.style.width = "100%";
        }
        
        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }

        setTimeout(() => {
            const progressContainer = document.querySelector('.loading-progress-bar-container') as HTMLElement;
            if (progressContainer) {
                progressContainer.style.transition = "opacity 0.5s ease-out";
                progressContainer.style.opacity = "0";
            }

            setTimeout(() => {
                if (progressContainer) {
                    progressContainer.style.display = 'none';
                }
                
                const startBtn = document.getElementById('loadingStartButton');
                if (startBtn) {
                    startBtn.classList.remove('hide');
                    startBtn.style.opacity = "0";
                    startBtn.style.display = 'flex';
                    void startBtn.offsetWidth;
                    startBtn.style.transition = "opacity 0.5s ease-in";
                    startBtn.style.opacity = "1";
                    
                    const transitionToGame = () => {
                        const mainContent = document.querySelector(".main");
                        if (mainContent) {
                            mainContent.classList.remove("hide");
                        }
                        const tourService = TourService.getInstance();
                        tourService.checkAndStart();
                        const iframe = document.getElementById('gameplayIframe') as HTMLIFrameElement;
                        if (iframe && iframe.contentWindow) {
                            const isSoundOn = localStorage.getItem("sound") !== "false";
                            const isMusicOn = localStorage.getItem("music") !== "false";
                            iframe.contentWindow.postMessage({ type: 'SOUND_TOGGLE', data: { setting: 'sound', enabled: isSoundOn } }, '*');
                            iframe.contentWindow.postMessage({ type: 'MUSIC_TOGGLE', data: { setting: 'music', enabled: isMusicOn } }, '*');
                        }
                        loadingContainer.style.transition = "opacity 0.5s ease-out";
                        loadingContainer.style.opacity = "0";
                        setTimeout(() => {
                            loadingContainer.classList.add("hide");
                            loadingContainer.style.display = "none";
                        }, 500);
                    };
                    startBtn.onclick = transitionToGame;
                }
            }, 500);
        }, remainingTime + 200); 
    }
};


export class Body {
  tabs: Tabs;
  betPanel: BetPanel;
  betTable: BetTable;
  gamePlay: GamePlayComponent;
  oddSelector: OddsSelector;
  panelTable: PanelTable;
  private playerBalance: number = 0;
  private currencyCode: string = "";
  
  private updateBalanceDisplay() {
    const balanceAmount = document.querySelector('.balance-amount');
    const balanceCurrency = document.querySelector('.balance-currency');
    
    if (balanceAmount) {
      const formattedBalance = this.playerBalance.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      balanceAmount.textContent = formattedBalance;
    }
    
    if (balanceCurrency) {
      balanceCurrency.textContent = this.currencyCode;
    }
  }
  
  constructor() {
    this.tabs = new Tabs();
    this.betTable = new BetTable();
    this.gamePlay = gamePlayComponent = new GamePlayComponent();
    this.panelTable = new PanelTable();

    storeClass.onPlayerBalanceChange((balance: any) => {
        const config = storeClass.getConfig();
        const player = storeClass.getPlayer();
        const currencyCode = config?.currencyCode;
        if (currencyCode && player.userId) {
          const balanceData = {
            balance: balance,
            currencyCode: currencyCode,
          };
            this.playerBalance = balanceData.balance;
            this.currencyCode = balanceData.currencyCode;
            this.updateBalanceDisplay();
        }
      });

    gameSDKV2.onPlayerBalanceChanged().subscribe((data: any) => {
       this.playerBalance = data.balance;
       this.updateBalanceDisplay();
    });
  }

  render() {
    const betTableContent = this.betTable.render();
    const domBody = document.getElementById("gamePlayBodyMain");
    const gamePlayContent = this.gamePlay.init();
    const isMobile = window.innerWidth < 768;
    const panelBodyTableContent = this.panelTable.render();

    const body = `
              <div id="loadingContainer" class="loading-overlay" style="
                          background-image: url(./assets/icons/loading-screen/loading_screenbg.webp) !important;
                          background-size: cover !important;
                          background-repeat: no-repeat !important;
                          background-position: center !important;
                    ">
                    <div class="loading-image-container" style="
                          background-image: url(./assets/icons/loading-screen/loading_screenbgmobile.webp) !important;
                          background-size: cover !important;
                          background-repeat: no-repeat !important;
                          background-position: center !important;>
                        <img src="./assets/icons/loading-screen/loading_screenbgmobile.webp" alt="Loading" class="loading-image mobile-loading-image" />
                    </div>
                    <div class="loading-logo-container">
                        <img src="./assets/icons/loading-screen/galaxy_grab_title.webp" alt="Galaxy Grab" class="loading-logo" />
                    </div>
                    <div class="loading-progress-bar-container">
                        <div id="loadingProgressBar" class="loading-progress-bar"></div>
                    </div>
                    <div id="loadingStartButton" class="loading-start-button hide">
                        <img src="./assets/icons/loading-screen/loading_startbutton.webp" alt="Start Game" />
                    </div>
                    <div class="loading-exa-logo-container">
                        <img src="./assets/icons/loading-screen/exalogo.webp" alt="ExaGaming" class="loading-exa-logo" />
                    </div>
             </div>
            <div class="top-container">
              <img src="./assets/icons/galaxy-grab-title.svg" alt="galaxy-grab-title" class="title-at" />
              <div class="balance-container">
                <span class="balance-amount">${this.playerBalance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}</span>
                <span class="balance-currency">${this.currencyCode}</span>
              </div>
              <img src="./assets/icons/hamburgericon.svg" alt="hamburger-icon" class="hamburger-icon" />
            </div>
            <div id="game-content-container" class="container-g">
                <div id="toast-wrapper"></div>
                <!-- Main content - Initially hidden -->
                <div class='main hide' dir=${gameRtl ? "rtl" : "ltr"}>
                    <div id="panelBody" class="panel-wrapper${
                      isMobile ? "-mobile" : ""
                    }">
                        ${panelBodyTableContent}
                    </div>
                   ${gamePlayContent}
                </div>
            </div>

            <div id="modal-root">
            </div>

            <div id="blockContent" class="hide">
                        <div
                        style="
                                display: flex;
                                flex-direction: column;
                                justify-content: center;
                                align-items: center;
                                width: 100%;
                            "
                        >
                            <div style="
                            display: flex;
                            flex-direction: column;
                            gap: 3px;
                            align-items: center;
                        "
                        >
                        <div class="block-content-wrapper">
                                    <div>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="33" fill="none" viewBox="0 0 36 33"><path fill="#DC6803" d="M6 .175c1.063 0 2 .937 2 2v6H4v-6c0-1.063.875-2 2-2zm12 0c1.063 0 2 .937 2 2v6h-4v-6c0-1.063.875-2 2-2zm-16 10h20c1.063 0 2 .937 2 2 0 .187-.063.312-.063.437C19.313 13.925 16 18.175 16 23.175c0 .75.063 1.437.188 2.125a8.906 8.906 0 01-2.188.687v4.188c0 1.125-.938 2-2 2-1.125 0-2-.875-2-2v-4.188a9.998 9.998 0 01-8-9.812v-2c-1.125 0-2-.875-2-2 0-1.063.875-2 2-2zm25 22c-5 0-9-4-9-9 0-4.938 4-9 9-9 4.938 0 9 4.062 9 9 0 5-4.063 9-9 9zm0-3c.813 0 1.5-.625 1.5-1.5 0-.813-.688-1.5-1.5-1.5-.875 0-1.5.687-1.5 1.5 0 .875.625 1.5 1.5 1.5zm0-12c-.563 0-1 .5-1 1v5c0 .562.438 1 1 1 .5 0 1-.438 1-1v-5c0-.5-.5-1-1-1z"></path></svg>
                                </div>     
                            <div id="disconnection-title" style="color: #ee6700;">
                                    ${getTranslation("connection_error")}
                                </div>
                                <div id="disconnection-msg">
                                ${getTranslation("refresh_the_page")}
                        </div>
                            </div>
                         
                        </div>
                            
                        </div>
            </div>

         
            `;
    if (domBody) {
      loadingStartTime = Date.now();
      domBody.innerHTML = body;

      const progressBar = document.getElementById("loadingProgressBar");
      if (progressBar) {
          let width = 0;
          progressInterval = setInterval(() => {
              if (width >= 90) {
              } else {
                  const increment = Math.random() * 4 + 1;
                  width = Math.min(90, width + increment);
                  progressBar.style.width = width + "%";
              }
          }, 200);
      }

      // Don't hide loading container here - wait for GAME_CAN_START from websocket
      // const loadingEl = document.getElementById("loadingContainer");
      // loadingEl?.classList.add("hide");
      // const mainEl = domBody.querySelector(".main");
      // mainEl?.classList.remove("hide");
      
      // Update balance display after DOM is rendered
      this.updateBalanceDisplay();
      const username = playerUsername;
      console.log("username", username);
      if (!username) {
        const usernamePopup = new UsernamePopup();
        usernamePopup.mount();
      }

      const hamburger = new HamburgerMenu();
      hamburger.mount();
      const content = createModal();
      // gameSDK.getPlayerBalance({}) // Commented out - not available in ExaGamingSDK
      storeClass.onActiveModalChange(async (modal) => {
        switch (modal) {
          case "roundsHistory":
            showModal(roundsHistory(), true, true, null, null, true);
            initializeTabs();
            break;
          case "crashPoint":
            showModal(pointContent(), true, false, 169, 415, false);
            closePointModal();
            break;
          case "nickname":
            showModal(nickNameContent(), false, false, 169, 410, false);
            handleNickNameModal();
            break;
          case "fairness":
            showModal(fairnessContent());
            fairnessEventListeners();
            break;
          case "buyIn":
            showModal(
              buyInContent(),
              false,
              true,
              null,
              null,
              null,
              capitalizeFirstLetter(getTranslation("balance_transfer_approval"))
            );
            handleBuyInModal();
            break;
          case "loader":
            showModal(loadingContent(), false, false, 169);
            break;
          case "info":
            showModal(await InfoContent(), true, false, null, null, true);
            addEventListeners();
            break;
          default:
            closeModal();
            break;
        }
      });
      // gameSDK.uiIsReady() // Commented out - not available in ExaGamingSDK
      updateClock();
    }

    this.tabs.bindEvents();
    // this.betPanel.input.attachEventListeners();
    // this.betPanel.buttons.attachEventListeners();
    // this.betPanel.oddSelector.addEventListeners();
    // this.betPanel.modeSelector.addEventListeners();
    // this.betPanel.wheelSegmentSelector.addEventListeners();
    // this.betPanel.wheelRiskSelector.addEventListeners();
    // this.betPanel.towerRiskSelector.addEventListeners();


    this.betTable.adjustTableBodyHeight();
    this.betTable.chatAction();
    // this.gamePlay.attachRoundsHistoryListener();
    // this.gamePlay.attachHeaderEventListeners();
    const player = storeClass.getPlayer();

    // Attach panel table event listeners
    this.panelTable.attachEventListeners();
    
    setTimeout(() => {
      const canvasRef: HTMLCanvasElement | null = document.getElementById(
        "gamePlay"
      ) as HTMLCanvasElement;
      const parentRef: HTMLDivElement | null = document.getElementById(
        "canvasWrapperContainer"
      ) as HTMLDivElement;
      markerRef = { position: { x: 0, y: 0 } };
      const isMobile: boolean = window.matchMedia("(max-width: 600px)").matches;
      const bgcolor: string = "transparent";
      
      if (parentRef && canvasRef) {
        parentRef.style.backgroundColor = bgcolor;
        renderChart({ parentRef, canvasRef, markerRef, isMobile });
      }
    }, 1000);
  }

  async init() {
    ToastNotification.getInstance();
  }


}
