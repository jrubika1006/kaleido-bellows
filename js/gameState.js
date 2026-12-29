/**
 * KALEIDO BELLOWS
 * Phase 5: Centralized Game State Management
 */

export const GAME_STATES = {
    MAIN_MENU: "MAIN_MENU",
    INSTRUCTIONS: "INSTRUCTIONS",
    LEVEL_SELECT: "LEVEL_SELECT",
    CREDITS: "CREDITS",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETED: "LEVEL_COMPLETED",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY",
};

export const MAX_LEVELS = 4;

export const gameState = {
    current: GAME_STATES.MAIN_MENU,
    currentLevel: 1,
    unlockedLevel: 1,
    sanity: 100,
    score: 0,
    time: 0,
    lastTimestamp: 0,
};

const stateListeners = new Set();

export function onStateChange(listener) {
    stateListeners.add(listener);
    return () => stateListeners.delete(listener);
}

export function setGameState(nextState, options = {}) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
        console.warn(`Unknown game state: ${nextState}`);
        return;
    }

    const prevState = gameState.current;
    gameState.current = nextState;

    if (typeof options.level === "number") {
        gameState.currentLevel = Math.max(1, Math.min(MAX_LEVELS, options.level));
    }

    if (options.resetRun) {
        gameState.sanity = 100;
        if (options.resetScore) {
            gameState.score = 0;
        }
    }

    if (nextState === GAME_STATES.LEVEL_COMPLETED && gameState.currentLevel < MAX_LEVELS) {
        gameState.unlockedLevel = Math.max(gameState.unlockedLevel, gameState.currentLevel + 1);
    }

    stateListeners.forEach((listener) => listener(nextState, prevState, gameState));
}
