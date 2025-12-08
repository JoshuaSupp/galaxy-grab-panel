# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Start development server with hot reload (runs on port 3001)
npm start

# Build for production
npm run build

# Deploy (builds and runs deploy.js)
npm run deploy

# Note: No test framework is configured - tests show "Error: no test specified"
```

## Project Architecture

This is a multi-game originals panel UI implementation built with TypeScript, PixiJS, and WebSockets. It supports 10 different casino games through a unified adapter pattern.

### Core Structure

- **Entry Point**: `src/index.ts` - Initializes the main Game class and GamePlay instance
- **Game Engine**: `src/classes/GamePlay.ts` - Main game controller managing state and WebSocket connections
- **State Management**: `src/store/store.ts` - Custom reactive store with listener pattern for game state
- **WebSocket**: `src/websocket/index.ts` - Handles real-time communication with game server
- **UI Components**: `src/components/` - Modular UI components for different game sections
- **Game Configuration**: `src/helpers/gameConfigHelper.ts` - Centralized game definitions and iframe configurations

### Supported Games

The panel supports 10 casino games via adapter pattern:
- **Plinko** (ID: 30) - `PlinkoGameAdapter`
- **Mines** (ID: 32) - `MinesGameAdapter`
- **Wheel** (ID: 34) - `WheelGameAdapter`
- **Tower** (ID: 55) - `TowerGameAdapter`
- **Limbo** (ID: 56) - `LimboGameAdapter`
- **Dice** (ID: 57) - `DiceGameAdapter`
- **Keno** (ID: 58) - `KenoGameAdapter`
- **Crash** (ID: 70) - `CrashGameAdapter`
- **Roulette** (ID: 71) - `RouletteGameAdapter`
- **Billionaire** (ID: 76) - `BillionaireGameAdapter`

Each game has its own adapter in `src/components/Body/GamePlay/Adapters/` and specific bet panel components in `src/components/Body/BetPanel/`.

### Key Components

- **GamePlayComponent** (`src/components/Body/GamePlay/index.ts`): Canvas-based game visualization with chart rendering
- **Game Adapters** (`src/components/Body/GamePlay/Adapters/`): Game-specific logic for different casino games
- **Bet Panel** (`src/components/Body/BetPanel/`): Game-specific betting interfaces and controls
- **Modals** (`src/components/Modals/`): Game modals (history, fairness, info, etc.)
- **Chat System** (`src/components/Body/Chat/index.ts`): Real-time chat functionality

### State Management

The Store class uses a listener pattern to manage:
- Game state (active game, status, auto-cashout)
- Player data (balance, nickname, bets)
- Configuration (currency, bet limits, timing)
- Rounds history and active bets

### Dependencies

- **PixiJS 7.4.0**: Canvas rendering and graphics
- **GSAP**: Animations and tweening
- **Web Workers**: Background processing for bet calculations (`src/workers/betList.worker.js`)
- **ExaGaming SDK**: Integration with game backend

### Build System

Uses Webpack with separate configs:
- `webpack.common.js` - Shared configuration
- `webpack.dev.js` - Development server on port 3001 with external access
- `webpack.prod.js` - Production build configuration

Features:
- TypeScript compilation via ts-loader
- Asset copying and optimization
- Code splitting for vendor chunks
- Development server with hot reload and host 0.0.0.0

### URL Parameters

The game expects these query parameters:
- `nickname`: Player display name
- `balance`: Starting balance (default: 1000)
- `language`: UI language (default: en)
- `country`: Player country (default: US)
- `currency`: Currency code (default: USD)
- `pid`: Player ID

### Game Integration

Games are loaded via iframes from `https://game.exagaming.com/originals/stage/{gameId}/index.html` with:
- Cross-origin communication through `IframeService`
- Adapter pattern for game-specific logic
- Centralized configuration in `gameConfigHelper.ts`