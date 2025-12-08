import { storeClass } from "../../../../classes/GamePlay";
import { getTranslation } from "../../../../helpers/helper";
import { boxWithText } from "./BoxWithTextHelper";
import { currentMarker } from "./RenderChartHelper";

export const addSellMarker = ({
    parent,
    amount
  }: any) => {
    const player = storeClass.getPlayer();
    const { x, y } = currentMarker?.position;
    const config = storeClass.getConfig();
    const title = getTranslation('sell');
    const container = boxWithText({
      text: `${title} ${amount}`,
      x: parent.x * -1 + x,
      y: parent.y * -1 + y - 70,
      fillColor: "07932C",
    });
    container.zIndex = 50;  
    parent.addChild(container);


    setTimeout(() => {
        parent.removeChild(container)
      }, 3000)

  };
  