/**
 * KALEIDO BELLOWS
 * Phase 5: Canvas Loop + Centralized Game State Integration
 */

import { GAME_STATES, MAX_LEVELS, gameState, setGameState, onStateChange } from "./gameState.js";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const screens = {
    [GAME_STATES.MAIN_MENU]: document.getElementById("main-menu"),
    [GAME_STATES.INSTRUCTIONS]: document.getElementById("instructions-screen"),
    [GAME_STATES.LEVEL_SELECT]: document.getElementById("level-select"),
    [GAME_STATES.PLAYING]: document.getElementById("game-hud"),
    [GAME_STATES.PAUSED]: document.getElementById("pause-screen"),
    [GAME_STATES.LEVEL_COMPLETED]: document.getElementById("level-complete-screen"),
    [GAME_STATES.GAME_OVER]: document.getElementById("game-over-screen"),
    [GAME_STATES.VICTORY]: document.getElementById("victory-screen"),
};

const hudLevel = document.getElementById("hud-level");
const hudSanity = document.getElementById("hud-sanity");
const hudScore = document.getElementById("hud-score");

function syncUI(activeState) {
    Object.entries(screens).forEach(([stateKey, el]) => {
        if (!el) return;
        // Keep HUD visible behind pause overlay for visual continuity
        if (stateKey === GAME_STATES.PLAYING && activeState === GAME_STATES.PAUSED) {
            el.hidden = false;
            return;
        }
        el.hidden = stateKey !== activeState;
    });

    if (hudLevel) hudLevel.textContent = `Level: ${gameState.currentLevel}`;
    if (hudSanity) hudSanity.textContent = `Sanity: ${Math.max(0, Math.round(gameState.sanity))}%`;
    if (hudScore) hudScore.textContent = `Score: ${gameState.score}`;
}

function setupUIEvents() {
    // Main Menu
    document.getElementById("btn-play")?.addEventListener("click", () => {
        setGameState(GAME_STATES.LEVEL_SELECT);
    });
    document.getElementById("btn-instructions")?.addEventListener("click", () => {
        setGameState(GAME_STATES.INSTRUCTIONS);
    });

    // Instructions
    document.getElementById("btn-back-from-instructions")?.addEventListener("click", () => {
        setGameState(GAME_STATES.MAIN_MENU);
    });

    // Level Selection
    document.getElementById("btn-back-from-levels")?.addEventListener("click", () => {
        setGameState(GAME_STATES.MAIN_MENU);
    });
    document.querySelectorAll(".level-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const level = Number(btn.dataset.level) || 1;
            setGameState(GAME_STATES.PLAYING, { level, resetRun: true, resetScore: true });
        });
    });

    // HUD & Pause
    document.getElementById("btn-pause")?.addEventListener("click", () => {
        if (gameState.current === GAME_STATES.PLAYING) {
            setGameState(GAME_STATES.PAUSED);
        }
    });
    document.getElementById("btn-resume")?.addEventListener("click", () => {
        setGameState(GAME_STATES.PLAYING);
    });
    document.getElementById("btn-restart-level")?.addEventListener("click", () => {
        setGameState(GAME_STATES.PLAYING, { level: gameState.currentLevel, resetRun: true });
    });
    document.getElementById("btn-pause-menu")?.addEventListener("click", () => {
        setGameState(GAME_STATES.MAIN_MENU);
    });

    // Level Completed
    document.getElementById("btn-next-level")?.addEventListener("click", () => {
        if (gameState.currentLevel < MAX_LEVELS) {
            setGameState(GAME_STATES.PLAYING, { level: gameState.currentLevel + 1, resetRun: true });
        } else {
            setGameState(GAME_STATES.VICTORY);
        }
    });
    document.getElementById("btn-complete-menu")?.addEventListener("click", () => {
        setGameState(GAME_STATES.MAIN_MENU);
    });

    // Game Over
    document.getElementById("btn-retry-level")?.addEventListener("click", () => {
        setGameState(GAME_STATES.PLAYING, { level: gameState.currentLevel, resetRun: true });
    });
    document.getElementById("btn-gameover-menu")?.addEventListener("click", () => {
        setGameState(GAME_STATES.MAIN_MENU);
    });

    // Final Victory
    document.getElementById("btn-play-again")?.addEventListener("click", () => {
        setGameState(GAME_STATES.PLAYING, { level: 1, resetRun: true, resetScore: true });
    });
    document.getElementById("btn-victory-menu")?.addEventListener("click", () => {
        setGameState(GAME_STATES.MAIN_MENU);
    });

    // Keyboard Pause Toggle
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" || e.key.toLowerCase() === "p") {
            if (gameState.current === GAME_STATES.PLAYING) {
                setGameState(GAME_STATES.PAUSED);
            } else if (gameState.current === GAME_STATES.PAUSED) {
                setGameState(GAME_STATES.PLAYING);
            }
        }
    });
}

function update(dt) {
    if (gameState.current === GAME_STATES.PAUSED) {
        return;
    }
    gameState.time += dt;
}

function renderBackground() {
    ctx.fillStyle = "#07040c";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const pulse = 0.5 + 0.5 * Math.sin(gameState.time * 1.4);
    const radius = 260 + pulse * 45;
    const grad = ctx.createRadialGradient(
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2,
        20,
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2,
        radius
    );
    grad.addColorStop(0, `rgba(107, 33, 168, ${0.18 + pulse * 0.08})`);
    grad.addColorStop(0.55, `rgba(184, 29, 58, ${0.1 + pulse * 0.04})`);
    grad.addColorStop(1, "rgba(7, 4, 12, 0)");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function render() {
    renderBackground();
}

function gameLoop(timestamp) {
    if (!gameState.lastTimestamp) {
        gameState.lastTimestamp = timestamp;
    }
    const dt = Math.min((timestamp - gameState.lastTimestamp) / 1000, 0.1);
    gameState.lastTimestamp = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
}

function init() {
    onStateChange((nextState) => syncUI(nextState));
    setupUIEvents();
    setGameState(GAME_STATES.MAIN_MENU);
    requestAnimationFrame(gameLoop);
}

init();
