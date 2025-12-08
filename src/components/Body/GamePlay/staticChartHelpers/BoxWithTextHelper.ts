import { SmoothGraphics } from "@pixi/graphics-smooth";
import * as PIXI from "pixi.js";
import { isRtl as gameRtl } from '../../../../helpers/helper';
export const boxWithText = ({
  text,
  x,
  y,
  color = "0xffffff",
  fillColor = "0x1F84EF",
  borderColor = fillColor,
  paddingX = 5, 
}: any) => {
  const container: PIXI.Container = new PIXI.Container();

  const textStyle: PIXI.TextStyle = new PIXI.TextStyle({
    fontFamily: gameRtl ? "iranFont": "Arial",
    fontSize: 16,
    fill: color,
    align: "center",
  });
  const elText: PIXI.Text = new PIXI.Text(text, textStyle);
  elText.position.set(0, (18  + 2 * paddingX) / 2); 
  elText.anchor.set(0.5);

  const textWidth = elText.width;
  const boxWidth = textWidth + 2 * paddingX;
  const boxHeight = 18  + 2 * paddingX; 
  const radius = 4; 

  let elBox = new SmoothGraphics();
  elBox
    .beginFill(`0x${fillColor}`, 1) 
    .lineStyle(2, borderColor, 1) 
    .drawRoundedRect(-(boxWidth / 2), 0, boxWidth, boxHeight, radius) 
    .endFill();

  const line = new SmoothGraphics();
  line.lineStyle(1, `0x${fillColor}`).moveTo(0, 0).lineTo(0, 70);
  container.addChild(line as any);

  const marker = new SmoothGraphics();
  marker.beginFill(`0x${fillColor}`).drawCircle(0, 70, 5).endFill(); 
  container.addChild(marker as any);

  container.addChild(elBox as any);
  container.addChild(elText);

  container.x = x;
  container.y = y;
  
  container.cacheAsBitmap = true;

  return container;
};
