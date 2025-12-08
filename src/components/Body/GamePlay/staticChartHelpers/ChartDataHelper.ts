// import gsap from "gsap";

import { GRAPH_INTERVAL } from "../../../../data/constants";
import { globalVars } from "../../../../data/globals";

export let y = 1;
export let yData: number[] = [];
export let upperBound = 0;
export let loweBound = 0;
export let lastYValue = 0;
export let newValue: any = {
  newValue: 0,
  upperBound: 0,
  lowerBound: 0,
  graphYs: [],
};


export const updateYValue = (value: number[]) => {
  yData = value;
}


export const updateNewValue = (value: any) => {
  const graphValue = document.getElementById("graphValue");
  newValue = value;
  lastYValue =value?.graphYs && value?.graphYs[value?.graphYs?.length - 1];
  if(graphValue) {
    graphValue.innerText = String(lastYValue)

  }
}

export const updateUpperBound = (value: number) => {
  upperBound = value;
}
export const updateLowerBound = (value: number) => {
  upperBound = value;
}
const updateChartData = () => { 
  ////// let price = y + (Math.random() - 0.5) * (Math.random() * 200);
  ////// price = Math.max(0, Math.min(price, 400 + 400)); //TODO:

  let currentPrice = Number(globalVars.backendDataPrice);
  //////-- gsap.to(yData, { duration: 0.5, value: currentPrice });
  y = currentPrice;
 
  let input1: HTMLElement | null = document.getElementById("sellButtonText");
  
  // let input2: HTMLElement | null = document.getElementById("currentShareValue");
  // if (input1 === null || input2 === null) return;
  // input1.innerHTML = "";
  // input2.innerHTML = `${config.currency.symbol}0.0`;

  if (globalVars.player.buyAmount <= 0) return;

  // let currentShareValue = calculateCurrentShareValue(currentPrice); 
  // input1.innerHTML =
    // `(${config.currency?.symbol}` +
    // initFloat(currentShareValue) +
    // ")";
  // input2.innerHTML =
    // config.currency?.symbol + initFloat(currentShareValue);

  // if (currentShareValue <= 0) {
  //   SellStock(globalVars.player.buyAmount);
  // }
};

setInterval(() => {
  updateChartData(); 
}, GRAPH_INTERVAL);
