import { TowerGameAdapter } from "../components/Body/GamePlay/Adapters/TowerGameAdapter";
import { MinesGameAdapter } from "../components/Body/GamePlay/Adapters/MineGameAdapter";
import { KenoGameAdapter } from "../components/Body/GamePlay/Adapters/KenoGameAdapter";
import { LimboGameAdapter } from "../components/Body/GamePlay/Adapters/LimboGameAdapter";
import { DiceGameAdapter } from "../components/Body/GamePlay/Adapters/DiceGameAdapter";
import { WheelGameAdapter } from "../components/Body/GamePlay/Adapters/WheelGameAdapter";
import { PlinkoGameAdapter } from "../components/Body/GamePlay/Adapters/PlinkoGameAdapter";
import { RouletteGameAdapter } from "../components/Body/GamePlay/Adapters/RouletteGameAdapter";
import { CrashGameAdapter } from "../components/Body/GamePlay/Adapters/CrashGameAdapter";
import { BillionaireGameAdapter } from "../components/Body/GamePlay/Adapters/BillionaireGameAdapter";
import { gameSDKV2 } from "../websocket";


export interface GameConfig {
  gameId: string;
  gameName: string;
  iframeUrl: string;
  adapterClass: any;
  iframeConfig: {
    allowedOrigins: string[];
    targetOrigin?: string;
  };
}

class GameConfigHelper {
  crashService: any;
  constructor(crashService: any = null) {
    this.crashService = gameSDKV2;
  }
  getConfig() {
    return this.crashService.getConfig();
  }
  getLaunchUrl(gameId: string): string | null {
    const config = this.getConfig();
    if (config && config.gameSettings?.launchUrl) {
      return config.gameSettings.launchUrl;
    }
    return null;
  }
}



export const GAME_CONFIGS: Record<string, GameConfig> = {
  "1": {
    gameId: "1",
    gameName: "AZTECMAN",
    iframeUrl: "http://10.255.254.33:5189/",
    adapterClass: CrashGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5187/",
    },
  },
  "2": {
    gameId: "2",
    gameName: "FOLLOWTHEARROW",
    iframeUrl: "http://10.17.1.127:5189/",
    adapterClass: CrashGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5189/",
    },
  },
  "3": {
    gameId: "3",
    gameName: "GALAXY_GRAB",
    iframeUrl: "http://10.255.254.154:5182/",
    adapterClass: CrashGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5182/",
    },
  },
  "4": {
    gameId: "4",
    gameName: "POWEROFTHOR",
    iframeUrl: "http://10.255.254.44:5188/",
    adapterClass: CrashGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5188/",
    },
  },  
  "30": {
    gameId: "30",
    gameName: "plinko",
    iframeUrl: " http://10.255.254.44:5129/",
    adapterClass: PlinkoGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5129/",        
    },
  },
  "32": {
    gameId: "32",
    gameName: "mines",
    iframeUrl: "http://10.255.254.44:5183/",
    adapterClass: MinesGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5183/",
    },
  },
  "34": {
    gameId: "34",
    gameName: "wheel",
    iframeUrl: "http://10.255.254.44:5189/",
    adapterClass: WheelGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5189/",
    },
  },
  "54": {
    gameId: "54",
    gameName: "aviatorturbo",
    iframeUrl: "http://10.255.254.33:5189/",
    adapterClass: CrashGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.33:5189/",
    },
  },
  "55": {
    gameId: "55",
    gameName: "tower",
    iframeUrl: "http://10.255.254.44:5185/",
    adapterClass: TowerGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5185/",
    },
  },
  "56": {
    gameId: "56",
    gameName: "limbo",
    iframeUrl: "http://10.255.254.44:5182/",
    adapterClass: LimboGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5182/",
    },
  },
  "57": {
    gameId: "57",
    gameName: "dice",
    iframeUrl: "http://10.255.254.44:8080/",
    adapterClass: DiceGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: " http://10.255.254.44:8080/",
    },
  },
  "58": {
    gameId: "58",
    gameName: "keno",
    iframeUrl: "https://game.exagaming.com/originals/stage/58/index.html",
    adapterClass: KenoGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "https://game.exagaming.com/originals/stage/58/index.html",
    },
  },
  "70": {
    gameId: "70",
    gameName: "crash",
    iframeUrl: "http://10.255.254.33:5188/",
    adapterClass: CrashGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5188/",
    },
  },
  "71": {
    gameId: "71",
    gameName: "roulette",
    iframeUrl: " http://10.255.254.44:5199/",
    adapterClass: RouletteGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5199/",
    },
  },
  "76": {
    gameId: "76",
    gameName: "billionaire",
    iframeUrl: "http://10.255.254.44:5183/",
    adapterClass: BillionaireGameAdapter,
    iframeConfig: {
      allowedOrigins: ["http://localhost:3000", "http://localhost:8080", "*"],
      targetOrigin: "http://10.255.254.44:5183/",
    },
  },
};

export function getGameConfig(gameId: string): GameConfig | null {
  const baseConfig = GAME_CONFIGS[gameId];
  if (!baseConfig) return null;
  if (gameId == "3") {
    const gameConfigHelper = new GameConfigHelper();
    const dynamicLaunchUrl = gameConfigHelper.getLaunchUrl(gameId);
    if (dynamicLaunchUrl) {
      return {
        ...baseConfig,
       iframeUrl: `${String(dynamicLaunchUrl)}?v=1.0.2`,
        iframeConfig: {
          ...baseConfig.iframeConfig,
          targetOrigin: dynamicLaunchUrl
        }
      };
    }
  }
  return baseConfig;
}
