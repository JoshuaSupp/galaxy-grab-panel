import * as PIXI from 'pixi.js'

export class Box {
    box: PIXI.Graphics
    mainContainer: PIXI.Container
    isVisible: boolean
    renderer: PIXI.Application
    constructor(renderer: PIXI.Application, mainContainer: PIXI.Container) {
      this.renderer = renderer;
      this.mainContainer = mainContainer;
      this.box = new PIXI.Graphics();
      this.isVisible = true; // Default visibility
  
      this.init();
    }
  
    init() {
      // Initial box drawing logic here
      this.draw();
    }
  
    draw() {
      if (!this.isVisible) return; // Skip drawing if not visible
  
      // Box drawing logic
      this.box.clear();
      this.box.beginFill(0x1570EF); // Example fill color
      this.box.drawRoundedRect(0, 0, 50, 20, 2); // Example dimensions
      this.box.endFill();
  
      // Ensure the box is added to the container
      if (!this.mainContainer.children.includes(this.box)) {
        this.mainContainer.addChild(this.box);
      }
    }
  
    show() {
      this.isVisible = true;
      this.draw(); 
    }
  
    hide() {
      this.isVisible = false;
      this.box.clear(); 
    }
  
  }
  