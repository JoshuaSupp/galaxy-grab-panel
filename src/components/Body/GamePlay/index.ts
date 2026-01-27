import { storeClass } from "../../../classes/GamePlay";
import { updatePointData } from "../../Modals/components/Point";
import { BetPanel } from "../Bet";
import { BetPanel2 } from "../Bet2";
import { shouldDisableToolbar } from "../BetPanel/BetButtons2";
export let burgerMenuOpen = false;
import { GameTypeManager } from "./Adapters/GameTypeManager";
import { gameSDKV2 } from "../../../websocket";

class MultiplierStripComponent {
  private container: HTMLElement | null = null;
  private strip: HTMLElement | null = null;
  private roundMultipliers: number[] = [];
  private isDragging: boolean = false;
  private startX: number = 0;
  private scrollLeft: number = 0;

  init() {
    this.container = document.querySelector(".multiplier-strip-container") as HTMLElement | null;
    this.strip = document.querySelector(".multiplier-strip") as HTMLElement | null;
    this.attachScrollListeners();
    this.render();
  }

   private attachScrollListeners() {
    if (!this.container) return;
    this.container.style.cursor = 'grab';

    this.container.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.startX = e.pageX - this.container!.offsetLeft;
      this.scrollLeft = this.container!.scrollLeft;
      this.container!.style.cursor = 'grabbing';
    });

    this.container.addEventListener('mouseleave', () => {
      this.isDragging = false;
      this.container!.style.cursor = 'grab';
    });

    this.container.addEventListener('mouseup', () => {
      this.isDragging = false;
      this.container!.style.cursor = 'grab';
    });

    this.container.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      e.preventDefault();
      const x = e.pageX - this.container!.offsetLeft;
      const walk = (x - this.startX) * 2;
      this.container!.scrollLeft = this.scrollLeft - walk;
    });
  }

  addMultiplier(multiplier: number) {
    this.roundMultipliers.unshift(multiplier);
    if (this.roundMultipliers.length > 80) {
      this.roundMultipliers = this.roundMultipliers.slice(0, 80);
    }
    this.render();
  }

  private getMultiplierColor(multiplier: number): string {
    if (multiplier < 5) return "rgb(52, 180, 255)";
    if (multiplier <= 20) return "#8A2BE2";
    return "#FF1493";
  }

  private render() {
    if (!this.strip) {
      return;
    }

    this.strip.innerHTML = this.roundMultipliers
      .map(
        (multiplier) =>
          `<div class="multiplier-item" style="color: ${this.getMultiplierColor(multiplier)}">
          ${multiplier.toFixed(2)}x
        </div>`
      )
      .join("");
  }
}

export class GamePlayComponent {
  currentNumberElement: HTMLElement | null;
  currentNumber: string;
  lastRoundsHistoryShort: any[];
  playerNickname: string;
  public gameTypeManager: GameTypeManager;
  public betPanel: BetPanel;
  public bet2Panel: BetPanel2;
  private isDualPanel: boolean = true;
  private multiplierStrip: MultiplierStripComponent;

  constructor() {
    this.currentNumberElement = null;
    this.currentNumber = "0.00x";
    this.lastRoundsHistoryShort = [];
    this.playerNickname = storeClass.getPlayer().nickname || "";

    // Initialize GameTypeManager
    this.gameTypeManager = new GameTypeManager(this);

    this.betPanel = new BetPanel();
    this.bet2Panel = new BetPanel2();
    this.multiplierStrip = new MultiplierStripComponent();
  }

  init() {
    const gamePlay = `
        <div id="gamePlayContainer" class="gamePlayContainer nonSelect" dir="ltr">
            <div id="gamePlayIframeContainer" class="gamePlayWrapper nonSelect" dir="ltr">
                <div class="multiplier-strip-container">
                  <div class="multiplier-strip"></div>
                </div>
                <div id="gameplayIframeWrapper" style="border-radius: 16px;display: flex;">
                    <!-- Iframe for external gameplay application -->
                    <iframe 
                        id="gameplayIframe" 
                        allow="autoplay; encrypted-media"
                        src="about:blank"
                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-modals"
                        data-pixi="true"
                        data-engine="pixi"
                        data-framework="pixijs"
                        allow="accelerometer; gyroscope; magnetometer; microphone; camera; midi; encrypted-media"
                        style="border: none;border-radius: 16px;width: 100%;top: 0px;background-color: rgb(31, 32, 35);display: block;"
                        title="Originals Game Play">
                    </iframe>
                    <!-- Placeholder box when no gameplay app is loaded -->
                    <div id="gameplayPlaceholder" class="gameplay-placeholder">
                        <div class="placeholder-content">
                            <div class="placeholder-chart">
                                <div class="chart-line"></div>
                                <div class="chart-dots">
                                    <div class="dot"></div>
                                    <div class="dot"></div>
                                    <div class="dot"></div>
                                </div>
                            </div>
                            <div class="placeholder-multiplier">1.00x</div>
                            <div class="placeholder-status">Loading Game...</div>
                            <div class="placeholder-spinner"></div>
                        </div>
                    </div>
                </div>
                <!-- Dual panels container (use original classes/structure for responsiveness) -->
                <div id="betPanelsContainer" class="bet-panels-container">
                  <div id="bottom-bet-panel" class="bottom-bet-panel">
                    ${this.betPanel.render()}
                  </div>
                  <div id="bottom-bet-panel2" class="bottom-bet-panel2">
                    ${this.bet2Panel.render()}
                  </div>
                </div>

                <!-- Single panel container (rendered only when toggled) -->
                <div id="singleBetPanelContainer" class="single-bet-panel-container hide"></div>
            </div>
        </div>
        `;

    setTimeout(async () => {
      this.currentNumberElement = document.getElementById("currentNumber");
      const success = await this.gameTypeManager.initializeGameAdapter();
      if (success) {
        this.gameTypeManager.updateIframeForGame();

         // Setup crash game round progress listener
        const crashAdapter = this.gameTypeManager.getCrashGameAdapter();
        if (crashAdapter) {
          crashAdapter.setOnRoundProgressCallback((data: any) => {
            if (data && data.isCrash === true && (data.currentMultiplier !== undefined && data.currentMultiplier !== null)) {
              this.multiplierStrip.addMultiplier(data.currentMultiplier);
            }
          });
        }
      }

      this.setupIframePostMessage();
      this.betPanel.attachEventListeners();
      this.bet2Panel.attachEventListeners();
      this.attachToggleEventListeners();
      this.updatePanelsView();
      this.multiplierStrip.init();

      document.addEventListener('betPanelButtonClick', (e: any) => {
        const panelId = e.detail?.panelId;
        const targetId = panelId == 1 ? 'bottom-bet-panel' : (panelId == 2 ? 'bottom-bet-panel2' : '');
        
        if (targetId) {
          const container = document.getElementById(targetId);
          if (container) {
            container.style.transition = 'opacity 0.2s ease';
            container.style.opacity = '0.9';
            setTimeout(() => {
              container.style.opacity = '1';
            }, 200);
          }
        }
      });
      // if (typeof gameSDKV2.onRoundProgress === "function") {
      //   gameSDKV2.onRoundProgress().subscribe((data: any) => {
      //     if (data && data.isCrash === true && data.currentMultiplier) {
      //       this.multiplierStrip.addMultiplier(data.currentMultiplier);
      //     }
      //   });
      // }

      window.addEventListener('bet-panels-content-updated', (e: any) => {
        try {
          const mode: 'single' | 'dual' = this.isDualPanel ? 'dual' : 'single';
          if (mode === 'dual') {
            const panel2 = document.getElementById('bottom-bet-panel2');
            if (panel2) this.renderToolbar(panel2 as HTMLElement, 'dual');
          } else {
            const panel1 = document.getElementById('bottom-bet-panel');
            if (panel1) this.renderToolbar(panel1 as HTMLElement, 'single');
          }
          this.attachToggleEventListeners();
          this.updateToolbarState();
        } catch (_) {
        }
      });
    }, 0);
    return gamePlay;
  }
  // attachHeaderEventListeners() {
  //     const headerHistory = document.getElementById('headerHistory');
  //     if (headerHistory) {
  //         headerHistory.addEventListener('click', (e) => {
  //             storeClass.setActiveModal("roundsHistory")
  //         });
  //     }

  //     document.getElementById("burger").addEventListener("click", function ()  {
  //         const burgerOpen = document.getElementById("burgerMenuOpen")
  //         const burger =  document.getElementById("burger")
  //         if(burgerOpen) {
  //           if(burgerMenuOpen) {
  //             burgerMenuOpen = false;
  //             burgerOpen.classList.add("hide")
  //             document.getElementById("burgerIconSvg").classList.remove("hide")
  //             document.getElementById("closeBurger").classList.add("hide")
  //             burger?.classList.add("burger-icon")
  //             burger?.classList.remove("burger-icon-open")
  //           }else{

  //             burgerOpen.classList.remove("hide")
  //             document.getElementById("burgerIconSvg").classList.add("hide")
  //             document.getElementById("closeBurger").classList.remove("hide")
  //             burger?.classList.remove("burger-icon")
  //             burger?.classList.add("burger-icon-open")
  //             burgerMenuOpen = true;
  //             setTimeout(() => {
  //               document.addEventListener('click', handleClickOutside, false);
  //             }, 100)
  //           }

  //         }

  //       })
  //       document.getElementById("fairness")?.addEventListener("click", function () {
  //           storeClass.setActiveModal("fairness")
  //         });
  //         document.getElementById("info")?.addEventListener("click", function () {
  //             storeClass.setActiveModal("info")

  //           });
  //         document.getElementById("chat")?.addEventListener("click", function () {
  //             switchFooterTab('chat');
  //         });
  //         document.getElementById("mute")?.addEventListener("click", function () {
  //             document.getElementById("mute").classList.add("hide");
  //             document.getElementById("unmute").classList.remove("hide");
  //           });

  //           document.getElementById("unmute")?.addEventListener("click", function () {
  //             document.getElementById("unmute").classList.add("hide");
  //             document.getElementById("mute").classList.remove("hide");
  //           });
  // }
  // attachRoundsHistoryListener() {
  //     const roundsHistory = document.getElementById('roundsHistory');
  //     if (roundsHistory) {
  //         roundsHistory.addEventListener('click', (e) => {
  //             const target = e.target as HTMLElement;
  //             if (target && target.classList.contains('oddsItem-header')) {
  //                 const dataPoint = target.getAttribute('data-position');
  //                 const dataHash = target.getAttribute('data-position-mode');
  //                 const dataMd5 = target.getAttribute('data-close-amount');
  //                 const dataRoundIndex = target.getAttribute('data-open-amount');
  //                 const dataOdd = target.getAttribute('data-odds');
  //                 const dataTime = target.getAttribute('data-time');
  //                 const closeTime = target.getAttribute('data-close-time');
  //                 const currency = target.getAttribute('data-currency');
  //                 const status = target.getAttribute('data-status');
  //                 const formattedProfit = target.getAttribute('data-formatted-profit');
  //                 const formattedOdds = target.getAttribute('data-formatted-odds');
  //                 const formattedCloseAmount = target.getAttribute('data-formatted-close-amount');

  //                 updatePointData({
  //                     position: dataPoint,
  //                     positionMode: dataHash,
  //                     closeAmount: dataMd5,
  //                     openAmount: dataRoundIndex,
  //                     odds: dataOdd,
  //                     time: dataTime,
  //                     closeTime: closeTime,
  //                     currency: currency,
  //                     formattedProfit,
  //                     formattedCloseAmount,
  //                     formattedOdds,
  //                     status
  //                 })
  //                 setTimeout(() => {
  //                     storeClass.setActiveModal("crashPoint")

  //                 }, 0);

  //             }
  //         });
  //     }
  // }
  // updateLastRoundsHistory = (rounds: any[]) => {
  //     const lastRoundHistoryDom = document.getElementById('roundsHistory');

  //     if(lastRoundHistoryDom && rounds) {
  //         lastRoundHistoryDom.innerHTML = '';

  //             for (let index = 0; index < rounds.length; index++) {
  //                 const round = rounds[index];
  //                 if(round.closedAt && round.closeAmount !== undefined) {
  //                     console.log("round", round)
  //                     const color =round.closeAmount >= round.openAmount ? 'green' : 'odd_normal';
  //                     const formattedNumber = `${(round.closeAmount / round.openAmount).toFixed(2)}x`;
  //                     const div = document.createElement('div');
  //                     div.classList?.add('oddsItem-header', String(color));
  //                     div.dataset.position = round.position;
  //                     div.dataset.positionMode = round.positionMode;
  //                     div.dataset.closeAmount = round.closeAmount;
  //                     div.dataset.openAmount = round.openAmount;
  //                     div.dataset.odds = round.formattedOdds;
  //                     div.dataset.time = round.formattedOpenedAt;
  //                     div.dataset.closeTime = round.formattedClosedAt;
  //                     div.dataset.currency = round.currency;
  //                     div.dataset.formattedProfit = round.formattedProfit;
  //                     div.dataset.formattedCloseAmount = round.formattedCloseAmount;
  //                     div.dataset.formattedOdds = round.formattedOdds;
  //                     div.dataset.status = round.status;

  //                     div.textContent = formattedNumber;
  //                     lastRoundHistoryDom.appendChild(div);
  //                 }
  //             }
  //             const div = document.createElement('div');
  //             div.id = 'roundHistorySelectorShadow';

  //             lastRoundHistoryDom.appendChild(div);

  //     }

  // }

  // updateNumber(newNumber: string) {
  //     this.currentNumber = newNumber;
  //     if (this.currentNumberElement) {
  //         this.currentNumberElement.textContent = newNumber;
  //         this.currentNumberElement.style.color = 'white';
  //     }
  // }

  // crash(number: number) {
  //     const color = number >= 1.8 ? 'green' : 'red';
  //     const formattedNumber = `${number.toFixed(2)}x`;
  //     if (this.currentNumberElement) {
  //         this.currentNumberElement.textContent = formattedNumber;
  //         this.currentNumberElement.style.color = color;
  //     }
  // }

  // updateDisplayStyle() {
  //     if (this.currentNumberElement) {
  //         const isMobile = window.innerWidth < 768;
  //         this.currentNumberElement.style.fontSize = isMobile ? '50px' : '100px';
  //     }
  // }

  reset() {
    // this.updateNumber('0.00x');
    if (this.currentNumberElement) {
      this.currentNumberElement.style.color = "white";
    }
  }

  setupIframePostMessage() {
    const iframeUrl = this.gameTypeManager.getGameIframeUrl();
    if (!iframeUrl) {
      this.showPlaceholder();
    } else {
      this.hidePlaceholder();
    }
  }

  handleGameplayReady() {
    this.hidePlaceholder();
    this.sendPanelDataToIframe();
  }

  handleRoundStart() {
    this.reset();
  }

  sendPanelDataToIframe() {
    const iframe = document.getElementById(
      "gameplayIframe"
    ) as HTMLIFrameElement;
    if (iframe && iframe.contentWindow) {
      const panelData = {
        type: "PANEL_DATA",
        player: storeClass.getPlayer(),
        game: storeClass.getGame(),
        config: storeClass.getConfig(),
        lastRounds: this.lastRoundsHistoryShort,
      };

      iframe.contentWindow.postMessage(panelData, "*");
    }
  }

  sendMessageToIframe(message: any) {
    const iframe = document.getElementById(
      "gameplayIframe"
    ) as HTMLIFrameElement;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(message, "*");
    }
  }

  showPlaceholder() {
    const placeholder = document.getElementById("gameplayPlaceholder");
    const iframe = document.getElementById("gameplayIframe");
    if (placeholder && iframe) {
      placeholder.style.display = "flex";
      iframe.style.display = "none";
    }
  }

  hidePlaceholder() {
    const placeholder = document.getElementById("gameplayPlaceholder");
    const iframe = document.getElementById("gameplayIframe");
    if (placeholder && iframe) {
      placeholder.style.display = "none";
      iframe.style.display = "block";
    }
  }

  private attachToggleEventListeners() {
    const toSingleBtn = document.getElementById("panelToggleToSingle");
    const toDualBtn = document.getElementById("panelToggleToDual");
    if (toSingleBtn) {
      toSingleBtn.addEventListener("click", () => {
        this.isDualPanel = false;
        this.updatePanelsView();
      });
    }
    if (toDualBtn) {
      toDualBtn.addEventListener("click", () => {
        this.isDualPanel = true;
        this.updatePanelsView();
      });
    }
  }

  private updatePanelsView() {
    const dualContainer = document.getElementById("betPanelsContainer");
    const singleContainer = document.getElementById("singleBetPanelContainer");
    const panel1 = document.getElementById("bottom-bet-panel");
    const panel2 = document.getElementById("bottom-bet-panel2");
    if (!dualContainer || !singleContainer || !panel1 || !panel2) return;
    document.querySelectorAll('.bet-panels-toolbar').forEach(el => el.remove());
    if (this.isDualPanel) {
      dualContainer.classList.remove("hide");
      singleContainer.classList.add("hide");
      dualContainer.classList.add("toolbar-right");
      dualContainer.classList.remove("toolbar-left");
      singleContainer.classList.remove("toolbar-right");
      singleContainer.classList.remove("toolbar-left");
      if (panel1.parentElement !== dualContainer) {
        if (panel2 && dualContainer.contains(panel2)) {
          dualContainer.insertBefore(panel1, panel2);
        } else {
          dualContainer.appendChild(panel1);
        }
      } else {
        if (
          panel2 &&
          dualContainer.contains(panel1) &&
          dualContainer.contains(panel2)
        ) {
          dualContainer.insertBefore(panel1, panel2);
        }
      }
      if (panel2.parentElement !== dualContainer) {
        dualContainer.appendChild(panel2);
      }
      panel1.classList.remove("hide");
      panel1.className = "bottom-bet-panel";
      panel1.innerHTML = this.betPanel.render();
      this.betPanel.attachEventListeners();

      panel2.classList.remove("hide");
      panel2.className = "bottom-bet-panel2";
      panel2.innerHTML = this.bet2Panel.render();
      this.bet2Panel.attachEventListeners();
      this.renderToolbar(panel2, 'dual');
      this.attachToggleEventListeners();
    } else {
      dualContainer.classList.add("hide");
      singleContainer.classList.remove("hide");
      singleContainer.classList.add("toolbar-right");
      singleContainer.classList.remove("toolbar-left");
      dualContainer.classList.remove("toolbar-right");
      dualContainer.classList.remove("toolbar-left");
      if (panel1.parentElement !== singleContainer) {
        singleContainer.appendChild(panel1);
      }
      panel1.classList.remove("hide");
      panel1.className = "bottom-bet-panel";
      panel1.innerHTML = this.betPanel.render();
      this.betPanel.attachEventListeners();
      this.renderToolbar(panel1, 'single');
      this.attachToggleEventListeners();
      this.updateToolbarState();
      panel2.innerHTML = "";
      panel2.classList.add("hide");
    }
  }

  private renderToolbar(target: HTMLElement, mode: 'single' | 'dual') {
    if (!target) return;
    const existingToolbar = target.querySelector('.bet-panels-toolbar');
    if (existingToolbar) existingToolbar.remove();
    const toolbar = document.createElement('div');
    toolbar.className = 'bet-panels-toolbar';
    const btn = document.createElement('button');
    btn.className = 'panel-toggle-btn';
    if (mode === 'dual') {
      btn.id = 'panelToggleToSingle';
      btn.title = 'Show single panel';
      btn.setAttribute('aria-label', 'Show single panel');
      btn.innerHTML = '<img src="assets/icons/betpanelminisicon.svg" alt="Minimize panels" />';
    } else {
      btn.id = 'panelToggleToDual';
      btn.title = 'Show both panels';
      btn.setAttribute('aria-label', 'Show both panels');
      btn.innerHTML = '<img src="assets/icons/betpanelplusicon.svg" alt="Expand panels" />';
    }
    toolbar.appendChild(btn);
    target.appendChild(toolbar);
  }
  
  public updateToolbarState() {
    const toolbars = document.querySelectorAll('.bet-panels-toolbar');
    toolbars.forEach(toolbar => {
      const btn = toolbar.querySelector('.panel-toggle-btn') as HTMLButtonElement;
      if (!btn) return;
      if (shouldDisableToolbar) {
        (toolbar as HTMLElement).style.pointerEvents = 'none';
        (toolbar as HTMLElement).style.opacity = '0.5';
        (toolbar as HTMLElement).style.cursor = 'not-allowed';
        btn.disabled = true;
        btn.style.pointerEvents = 'none';
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
      } else {
        (toolbar as HTMLElement).style.pointerEvents = '';
        (toolbar as HTMLElement).style.opacity = '';
        (toolbar as HTMLElement).style.cursor = '';
        btn.disabled = false;
        btn.style.pointerEvents = '';
        btn.style.opacity = '';
        btn.style.cursor = '';
      }
    });
  }

  // Method to get current game adapter (for external access)
  getCurrentGameAdapter() {
    return this.gameTypeManager.getCurrentGameAdapter();
  }

  // Method to get game type manager (for external access)
  getGameTypeManager() {
    return this.gameTypeManager;
  }
}
