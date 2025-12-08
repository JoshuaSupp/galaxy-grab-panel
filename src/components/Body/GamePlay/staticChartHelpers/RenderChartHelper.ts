import { SmoothGraphics } from "@pixi/graphics-smooth";
import * as particles from '@pixi/particle-emitter';
import gsap from "gsap";
import * as PIXI from "pixi.js";
import { storeClass } from "../../../../classes/GamePlay";
import { GRAPH_CIRCLE_MARKER_COLOR, GRAPH_CIRCLE_MARKER_SIZE, GRAPH_HORIZONTAL_LINE_THICKNESS, GRAPH_LINE_WIDTH, GRAPH_SPEED, GRAPH_X_INCREMENT } from "../../../../data/constants";
// import { flameConfig, mapServerYToUI } from "../../../../helpers/helper";
import { statusColor } from "../../../../pkg";
import { IRenderChart } from "../../../../types";
import { updateIsufficientFunds } from "../../BetPanel/InputComponent";
import { GridBackground } from "../components/GridBackgrounds";
import { lastYValue, newValue } from "./ChartDataHelper";
import { drawLine } from "./DrawLineHelper";


export let graphenObj: SmoothGraphics;
export let animationInProgress = false;
export let toggleParticleEmissionExternal: any;
export let updateParticleColorsExternal: any;
export let winningOdds:string = '0.00'

export const updateAnimationProcess = (value: boolean) => {
  animationInProgress = value;

}



export const updateWiningOdds = (odds: string) => {
  winningOdds = odds
}




export let currentMarker: {position: {x: number, y: number}}
export let pulsateMarkerExternal: any;
export const renderChart = ({
  parentRef,
  canvasRef,
  markerRef,
  isMobile,
}: IRenderChart) => {
  let explosion: PIXI.AnimatedSprite;

  const bgcolor =
  "#1f1933"
  const horizontalColor =
     "#333" ;
     // Font loading removed

    PIXI.Assets.load("./assets/spine/game-assets.json").then((resource) => {
      explosion = new PIXI.AnimatedSprite(resource.animations.crash);
    })
    
  let renderer = new PIXI.Application();
  let graphen = new SmoothGraphics();
  graphenObj = graphen;

  if (parentRef && canvasRef) {
    const smoothLine = new SmoothGraphics();
    const marker = new SmoothGraphics();
    const oddBoxContainer = new PIXI.Container();
    const box = new SmoothGraphics();
    
    oddBoxContainer.visible = false;
    oddBoxContainer.zIndex = 10
    storeClass.onPlayerBalance((playerD) =>{
        if(playerD.balance === 0 && !playerD?.betStatus?.status) {
          updateIsufficientFunds(true)
        }else{
          updateIsufficientFunds(false)

        }
      if(playerD?.betStatus?.status){
        oddBoxContainer.visible = true;
      }else{
        oddBoxContainer.visible = false;
      }
    })

    currentMarker = marker;

    let w = parentRef.offsetWidth;
    let h = parentRef.offsetHeight;
    let emitter: any;
    renderer = new PIXI.Application({
      backgroundColor: bgcolor,
      premultipliedAlpha: true,
      antialias: false,
      height: h,
      width: w,
      view:
        canvasRef ||
        (document.getElementById("gamePlay") as HTMLCanvasElement),
      resolution: window.devicePixelRatio,
      autoDensity: true,
      resizeTo: parentRef

    });
    const mainContainer = new PIXI.Container();
    renderer.stage.addChild(mainContainer);
     const setupEmitter = () => {
      // Assuming you have a global PIXI.Application instance named 'app'
      const textures = [PIXI.Texture.from('./assets/images/particle.png'), PIXI.Texture.from('./assets/images/Fire.png')];
      // @ts-ignore
      flameConfig.behaviors.find(behavior => behavior.type === "textureRandom").config.textures = textures;
  
      const emitterContainer = new PIXI.Container();
      emitterContainer.zIndex = 3;
    mainContainer.addChild(emitterContainer); // Ensure shared coordinate space with marker

    // emitter = new particles.Emitter(emitterContainer as any, flameConfig);
    emitter.emit = false;

    renderer.ticker.add((delta) => {
        emitter.update(delta * 0.01);
        
    });
  };

  // setupEmitter()

  const updateMarkerPosition = (newX: number, newY: number) => {
    marker.position.set(newX, newY);
    if(emitter) {

        emitter.updateOwnerPos(newX, newY);
    }
};
  // setupEmitter()
   const updateParticleColors = updateParticleColorsExternal = (startColor: string, endColor: string) => {
    // const colorBehavior = flameConfig.behaviors.find(behavior => behavior.type === "color");
    // if (colorBehavior) {
    //   colorBehavior.config.color.list[0].value = startColor;
    //   colorBehavior.config.color.list[1].value = endColor;
    // }
  };

   const toggleParticleEmission = toggleParticleEmissionExternal = (enable: boolean) => {
    if (emitter) {
      emitter.emit = enable;
    }
  };
    let gridBackground = new GridBackground(renderer, mainContainer, w, h);
    gridBackground.start();

    const particleContainer = new PIXI.ParticleContainer(10000, {
      scale: true,
      position: true,
      rotation: true,
      uvs: true,
      alpha: true,
  });

    renderer.ticker.stop();
    mainContainer.sortableChildren = true;
    graphen.zIndex = 1; 
    particleContainer.zIndex = 3;
    marker.zIndex = 5;
    mainContainer.addChild(graphen as any, smoothLine as any);
    mainContainer.addChild(particleContainer);
    mainContainer.addChild(marker as any);

    graphen.x = w * 0.3;
    graphen.y = h * 0.7;

    const resize = () => {
      w = parentRef.clientWidth;
      h = parentRef.clientHeight * 0.99;
      renderer.renderer.resize(w, h);
    
      gridBackground.stop();
      gridBackground = new GridBackground(renderer, mainContainer, w, h);
      gridBackground.start();
    
      graphen.x = w * 0.3; 
      graphen.y = h * 0.7;
    
      oddBoxContainer.x = renderer.screen.width - oddBoxContainer.width;
      oddBoxContainer.y = renderer.screen.height * 0.5 - oddBoxContainer.height / 2;
      
      updateMarkerPosition(currentMarker.position.x, currentMarker.position.y);
    };
    
    window.removeEventListener("resize", resize);
    window.addEventListener("resize", resize);

    const xData: number[] = [0];
    const yData: number[] = [0];

    let dx = GRAPH_X_INCREMENT;
    let x = 0;
    let lineWidth = GRAPH_LINE_WIDTH * (isMobile ? 0.5 : 1);
    const draw = (dx: number, y: number, cap: PIXI.LINE_CAP) => {
      x += dx * 0.9;
      xData.push(x);
      // yData.push(-y);
      if (x > w) {
        xData.shift();
        yData.shift();
      }

     const pointS =  drawLine({ graphen, xData, yData, cap, lineWidth });
       graphen.position.x -= dx * 0.7;


       return graphen.position.x;
    };

    marker.beginFill(GRAPH_CIRCLE_MARKER_COLOR);
    marker.drawCircle(0, 0, GRAPH_CIRCLE_MARKER_SIZE);
    marker.endFill();

    renderer.ticker.maxFPS = 60;
    // renderer.ticker.start();
    gsap.ticker.fps(GRAPH_SPEED);
    const exploade = () => {
      // animationInProgress = true; 
      mainContainer.addChild(explosion);
        explosion.zIndex = 10;
        explosion.width = renderer.screen.width *.2;
        explosion.height = renderer.screen.width *.2;
        explosion.anchor.set(0.5)
        explosion.x = marker.position.x;
        explosion.y = marker.position.y;
        explosion.loop = false
        explosion.play();         
        explosion.onFrameChange = (currentFrame: number) => {
            if(currentFrame >= explosion.totalFrames - 1) { 
              animationInProgress = false;
              mainContainer.removeChild(explosion);
            }
            
    
        }
    }
    const pulsateMarker = pulsateMarkerExternal = () => {
      gsap.to(marker.scale, {
        x: 1.5, 
        y: 1.5, 
        duration: 0.3,
        repeat: 1,
        yoyo: true, 
        ease: "power1.inOut",
        onStart: () => {
          exploade()
        },
        onComplete: () => {
          if(explosion) {
           explosion.gotoAndStop(0);
           mainContainer.removeChild(explosion);

          }

        }
      });
    };
     let speedFactor = 1; 
    const updateSpeedBasedOnAnimation = () => {
      speedFactor = animationInProgress ? 0.5 : 1; 
    };
    let shouldUpdateData = true;
    let currentBoxColor = '0x1570EF';
    box.beginFill(currentBoxColor);
    box.drawRoundedRect(0, 0, 50, 20, 0); 
    box.endFill();

    oddBoxContainer.addChild(box as any); 
    
    const message = "1.5x";
    const textStyle = new PIXI.TextStyle({
        fontFamily: 'Arial',
        fontSize: 12,
        fill: '#ffffff', 
        align: 'center'
    });
    const text = new PIXI.Text(message, textStyle);
    
  
    text.x = (50 - text.width) / 2;
    text.y = (20 - text.height) / 2; 
    text.zIndex = 10
    oddBoxContainer.addChild(text);
    
    // Finally, add the container to the main container
    mainContainer.addChild(oddBoxContainer);
    
    const updateBoxColor = (newColor: string) => {
      if (currentBoxColor !== newColor) {
          // Clear and redraw the box with the new color
          box.clear();
          box.beginFill(newColor);
          box.drawRoundedRect(0, 0, 50, 20, 2);
          box.endFill();
  
          // Update the current color
          currentBoxColor = newColor;
      }
  }
  // storeClass.onPlayerBalance((player) => {
  //     if(player.betStatus.success) {
  //       box.visible = true;
  //     }else{
  //       box.visible = false;
  //     }
  // })
    // gsap.ticker.add(() => {
    //   if (!animationInProgress) {
    //     const normalDat = mapServerYToUI(lastYValue, newValue.upperBound, newValue.lowerBound, h);
    //     yData.push(normalDat);
    //     if (yData.length > xData.length) {
    //       yData.shift(); 
    //     }
         
    //     const finalPoint = draw(dx, normalDat, PIXI.LINE_CAP.ROUND); 
    //     let newX = graphen.x + xData[xData.length - 1];

    //     let newY = graphen.y + yData[yData.length - 1];
    //     currentMarker.position = {x: marker.position.x, y: marker.position.y}
    //     marker.position.set(newX, newY);
   
    
    //     if (emitter) {
    //         emitter.updateOwnerPos(marker.x, marker.y);
    //     }
    //   smoothLine.position.y = marker.y;
    //   smoothLine.clear();
    //   smoothLine.lineStyle(GRAPH_HORIZONTAL_LINE_THICKNESS, horizontalColor);
    //   smoothLine.moveTo(0, 0);
    //   smoothLine.lineTo(w, 0);
    //   oddBoxContainer.x = renderer.screen.width - oddBoxContainer.width;
    //   oddBoxContainer.y = newY -  box.height / 2;
    //   text.text = winningOdds
    //   text.x = (50 - text.width) / 2; 
    //   updateBoxColor(statusColor);

    //   if (marker.position.y > h * 0.7) {
    //     const dy = marker.position.y - h * 0.5;
    //     gsap.to([graphen, smoothLine, marker,], {
    //       duration: 0.5,
    //       y: "-=" + dy,
    //     });
    //   } else if (marker.position.y < h * 0.3) {
    //     const dy = h * 0.5 - marker.position.y;

    //     gsap.to([graphen, smoothLine, marker], {
    //       duration: 0.5,
    //       y: "+=" + dy,
    //     });
    //   }

    //   if (marker.position.x > w * 0.7) {
    //     const dx = marker.position.x - w * 0.7;
    //     graphen.x -= dx;
    //     marker.x -= dx;
    //   } else if (marker.position.x < w * 0.2) {
    //     const dx = w * 0.2 - marker.position.x;
    //     graphen.x += dx;
    //     marker.x += dx;
    //   }

    //   renderer.ticker.update();
    // } else {
    //   updateSpeedBasedOnAnimation();
  

    //   const normalDat = mapServerYToUI(lastYValue, newValue.upperBound, newValue.lowerBound, h);
    //   yData.push(normalDat);
    //   if (yData.length > xData.length) {
    //     yData.shift(); 
    //   }
    //   draw(dx * speedFactor, normalDat, PIXI.LINE_CAP.ROUND); 
      
    // }
    // });
    
  }
  
};
