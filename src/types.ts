import { SmoothGraphics } from "@pixi/graphics-smooth";
import * as PIXI from "pixi.js";


export interface gameConfig {
  lang: {
    lang?: string;
    text: string;
  };
  currency: {
    title: string;
    symbol: string;
  };
  minBetAmount?: number;
  maxBetAmount?: number;
}
export type gamePlayLang = {
  lang?: string;
  text: string;

};




export enum TOAST_TRIGGER_TYPES {
  BUY = "buy",
  SELL = "sell",
  WIN = "win",
  LOSE = "lose",
  REJECTED = "rejected",
}

export interface IDrawLine {
  graphen: SmoothGraphics;
  xData: number[];
  yData: any;
  cap: PIXI.LINE_CAP;
  // isMobile: boolean;
  lineWidth: number;
}

export interface IUpdateMarkerPositions {
  marker: SmoothGraphics;
  w: number;
  graphen: SmoothGraphics;
}

export interface IRenderChart {
  parentRef: HTMLDivElement | undefined | null;
  canvasRef: HTMLCanvasElement | undefined | null;
  markerRef: { position: IPosition } | undefined;
  isMobile: boolean;
}

export interface IPosition {
  x: number;
  y: number;
}

export interface IPlayerSellResult {
  success: boolean;
  price: number;
  betAmount: number;
  winAmount: number;
}

// export interface IBuyMarker {
//   parent: SmoothGraphics;
//   markerRef: React.MutableRefObject<{ position: IPosition } | undefined>;
//   playerBuyResult: IPlayerBuyResultState;
// }
// export interface ISellMarker {
//   parent: SmoothGraphics;
//   markerRef: React.MutableRefObject<{ position: IPosition } | undefined>;
//   playerSellResult: IPlayerSellResultState;
// }

export interface ISpeedFix {
  renderer: PIXI.Application;
  parent: SmoothGraphics;
}

export interface IBuySellProps {
  markerRef: { position: IPosition } | undefined
}

export enum IBetStateStatus {
  INSUFFICIENT_FUNDS = "Insufficient Funds",
  LESS_THAN_MIN_AMOUNT = "less_than_min_amount", 
  PLAYING = "PLAYING", 
}

export interface IBetState {
  status: IBetStateStatus
}



export interface betButtonsStatus {
  updatedBetAmount: string;
  halveBtnIsEnable: boolean;
  doubleBtnIsEnable: boolean;
  maxBtnIsEnable: boolean;
  minBtnIsEnable: boolean;
}
