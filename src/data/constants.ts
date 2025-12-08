
export const PLAYER_INITIAL_BALANCE = 1000;
export const PLAYER_INITIAL_BET_AMOUNT = 100;

export let GRAPH_SPEED = 15; //--  15;
export let GRAPH_INTERVAL = 100; //50; //-- 250;
export let GRAPH_LINE_WIDTH = 2;
export const GRID_SIZE = 110;
export const GRID_LINE_COLOR = 0x547186; //0x3c3553;
export const GRID_LINE_THICKNESS = 1
export const GRAPH_BOX_HEIGHT = 50;  //-- price value equivalent per graph step
;
export const GRAPH_CIRCLE_MARKER_COLOR =  "#fff";
export const GRAPH_HORIZONTAL_LINE_THICKNESS = 1; 
export const GRID_SIZE_LABEL_DISTANCE = GRID_SIZE / 2;
export let GRAPH_X_INCREMENT = 10;
export let GRAPH_MIN_MAX_FACTOR = 3;

export let GRAPH_CIRCLE_MARKER_SIZE = 8; 

export const GRAPH_BACKGROUND = "./assets/trading/bg.jpg"; 
export const GRAPH_BACKGROUND_MOBILE = "./assets/trading/bg1.jpg"; 
export const GRAPH_BACKGROUND_WIDTH_MULTIPLIER =3.3

 
export const BACKGROUND_IMAGE = "./assets/trading/gamepanelbg.jpg"; 
export const BACKGROUND_IMAGE_PLAYER_ACTIVE_BET = "./assets/trading/playeractivebetbg.jpg"; 


export const MAX_PLAYER_HISTORY = 30; 



export let GAME_BACKGROUND_SPEED = 0.5;//5;
export const GAME_CHARACTER_SPEED = 5;

 


export const UpdateGraphConfig = (speed: number, increment: number, graphWidth = 2, graphFactor= 3, circleMarkerSize = 8, backgroundSpeed = 0.5) => {
    GRAPH_X_INCREMENT = increment;
    GRAPH_SPEED = speed;
    GRAPH_LINE_WIDTH = graphWidth;
    GRAPH_MIN_MAX_FACTOR = graphFactor
    GRAPH_CIRCLE_MARKER_SIZE = circleMarkerSize
    GAME_BACKGROUND_SPEED =  backgroundSpeed
}