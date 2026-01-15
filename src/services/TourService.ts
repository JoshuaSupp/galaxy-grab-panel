
import introJs from "intro.js";
import "intro.js/introjs.css";
import { storeClass } from "../classes/GamePlay";
import { getTranslatedText } from "../helpers/translationHelper";

export class TourService {
    private static instance: TourService;
    private intro: any;
    private hasSeenTour: boolean = false;
    private readonly STORAGE_KEY = "follow_arrow_tour_completed";

    private constructor() {
        this.intro = introJs();
        this.hasSeenTour = !!localStorage.getItem(this.STORAGE_KEY);
        this.configureTour();
    }

    public static getInstance(): TourService {
        if (!TourService.instance) {
            TourService.instance = new TourService();
        }
        return TourService.instance;
    }

    private configureTour(): void {
        const isRtl = storeClass.getConfig()?.language === "fa" || document.dir === "rtl";

        // Inject custom styles to fix visibility issues
        this.injectCustomStyles();

        this.intro.setOptions({
            scrollToElement: true,
            scrollPadding: 30, // Add padding for better positioning
            steps: [
                {
                    element: ".balance-container",
                    intro: getTranslatedText("Here you can see your current balance and currency."),
                    position: "bottom"
                },
                {
                    element: ".mode-selector",
                    intro: getTranslatedText("Switch between betting modes here (e.g., Bet vs Auto)."),
                    position: "bottom"
                },
                {
                    element: ".bet-selected-details",
                    intro: getTranslatedText("Enter your bet amount here."),
                    position: "auto"
                },
                {
                    element: "#bet1-buttons-wrapper",
                    intro: getTranslatedText("Click here to place your bet!"),
                    position: "auto"
                },
                {
                    element: "#panelBody",
                    intro: getTranslatedText("View your bet history, top bets, and live game stats here."),
                    position: "auto"
                }
            ],
            showStepNumbers: false,
            showBullets: true,
            exitOnOverlayClick: false,
            exitOnEsc: true,
            nextLabel: getTranslatedText("Next"),
            prevLabel: getTranslatedText("Back"),
            doneLabel: getTranslatedText("Done"),
            overlayOpacity: 0.7
        });

        this.intro.oncomplete(() => {
            this.markTourAsCompleted();
        });

        this.intro.onexit(() => {
            this.markTourAsCompleted();
        });
    }

    private markTourAsCompleted(): void {
        localStorage.setItem(this.STORAGE_KEY, "true");
        this.hasSeenTour = true;
    }

    public start(): void {
        // Small delay to ensure DOM elements are rendered
        setTimeout(() => {
            try {
                this.intro.start();
            } catch (error) {
                console.warn("[TourService] Failed to start tour:", error);
            }
        }, 500); // Increased timeout slightly to ensure layout is settled
    }

    public checkAndStart(): void {
        if (!this.hasSeenTour) {
            this.start();
        }
    }

    private injectCustomStyles(): void {
        const style = document.createElement('style');
        style.innerHTML = `
        .introjs-tooltip {
            color: #fff !important;
            background-color: #3e0973 !important;
            min-width: 250px;
            font-size: 14px;
            line-height: 1.5;
        }
        .introjs-tooltiptext {
            padding: 10px;
        }
        .introjs-button {
            color: #fff !important;
            text-shadow: none !important;
            background-color: transparent !important;
            border: 1px solid #fff !important;
        }
        .introjs-button:hover {
            background-color: rgba(255, 255, 255, 0.1) !important;
        }
        .introjs-arrow.top {
            border-bottom-color: #12403F !important;
        }
        .introjs-arrow.right {
            border-left-color: #12403F !important;
        }
        .introjs-arrow.bottom {
            border-top-color: #607372 !important;
        }
        .introjs-arrow.left {
            border-right-color: #12403F !important;
        }
        .introjs-helperLayer {
            background-color: rgba(18, 64, 63, 0.2);
            border: 1px solid rgba(18, 64, 63, 0.5);
        }
        .introjs-skipbutton {
            color: #fff !important;
        }
    `;
        document.head.appendChild(style);
    }

    public resetTour(): void {
        localStorage.removeItem(this.STORAGE_KEY);
        this.hasSeenTour = false;
        this.start();
    }
}
