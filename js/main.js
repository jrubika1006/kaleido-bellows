/**
 * KALEIDO BELLOWS
 * Phase 5: Canvas Loop + Centralized Game State Integration
 */

import { GAME_STATES, MAX_LEVELS, gameState, setGameState, onStateChange } from "./gameState.js";
import { OBSTACLES, renderEnvironment } from "./environment.js";
import { createPlayer, resetPlayer, updatePlayer, renderPlayer } from "./player.js";
import { createBellowsSystem, updateBellows, startCompression, releaseCompression, renderBellows } from "./bellows.js";
import { createHearthsSystem, triggerHearthAirflow, updateHearths, areAllHearthsInRange, renderHearths } from "./hearths.js";
import { createSymmetrySystem, rotateSymmetryAxis, updateSymmetryAxes, renderSymmetryAxes } from "./symmetry.js";
import { createFloorTiles, updateFloorTiles, renderFloorTiles } from "./floorTiles.js";
import { triggerScreenShake, updateEffects, applyScreenShake, renderHorrorEffects } from "./effects.js";
import { startAmbience, playBellowsSound, toggleSound } from "./audio.js";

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
    [GAME_STATES.CREDITS]: document.getElementById("credits-screen"),
    [GAME_STATES.PLAYING]: document.getElementById("game-hud"),
    [GAME_STATES.PAUSED]: document.getElementById("pause-screen"),
    [GAME_STATES.LEVEL_COMPLETED]: document.getElementById("level-complete-screen"),
    [GAME_STATES.GAME_OVER]: document.getElementById("game-over-screen"),
    [GAME_STATES.VICTORY]: document.getElementById("victory-screen"),
};

const hudLevel = document.getElementById("hud-level");
const hudTimer = document.getElementById("hud-timer");
const hudHearths = document.getElementById("hud-hearths");
const hudSymmetry = document.getElementById("hud-symmetry");
const hudAirflow = document.getElementById("hud-airflow");
const hudFloor = document.getElementById("hud-floor");
const hudScore = document.getElementById("hud-score");

const ARENA_BOUNDS = { left: 54, right: CANVAS_WIDTH - 54, top: 64, bottom: CANVAS_HEIGHT - 20 };
const player = createPlayer(CANVAS_WIDTH / 2, 440);
let bellowsList = createBellowsSystem(1);
let hearthsList = createHearthsSystem(1);
let symmetryAxes = createSymmetrySystem(1);
let floorTiles = createFloorTiles(1);
let holdTimer = 0;
let levelTimeLimit = 90;
const LEVEL_GOALS = { 1: 30, 2: 45, 3: 60, 4: 75 };
const LEVEL_NAMES = {
    1: "The Silent Rose",
    2: "The Crimson Forge",
    3: "The Fractured Sanctum",
    4: "The Hollow Kaleidoscope",
};
const input = { left: false, right: false, up: false, down: false };

function updateHUD() {
    const goalSeconds = LEVEL_GOALS[gameState.currentLevel] || 30;
    const remaining = Math.max(0, Math.ceil(goalSeconds - holdTimer));
    const optimalHearths = hearthsList.filter((h) => h.status === "OPTIMAL").length;
    const alignedAxes = symmetryAxes.filter((a) => a.aligned).length;
    const activeBellows = bellowsList.find((b) => b.airflowState !== "IDLE") || bellowsList.find((b) => b.selected);
    const crackingTile = floorTiles.some((t) => t.state === "CRACKING");

    if (hudLevel) hudLevel.textContent = `L${gameState.currentLevel}`;
    if (hudTimer) hudTimer.textContent = `Time: ${remaining}s`;
    if (hudHearths) hudHearths.textContent = `Hearths: ${optimalHearths}/${hearthsList.length}`;
    if (hudSymmetry) hudSymmetry.textContent = `Axes: ${alignedAxes}/${symmetryAxes.length}`;
    if (hudAirflow) hudAirflow.textContent = `Air: ${activeBellows ? activeBellows.airflowState : "IDLE"}`;
    if (hudFloor) {
        hudFloor.textContent = crackingTile ? "Floor: CRACKING!" : "Floor: SAFE";
        hudFloor.style.color = crackingTile ? "#ff4d6d" : "#86efac";
    }
    if (hudScore) hudScore.textContent = `Score: ${gameState.score}`;
}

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

    // Lock/unlock level buttons based on progression
    document.querySelectorAll(".level-btn").forEach((btn) => {
        const level = Number(btn.dataset.level) || 1;
        const locked = level > gameState.unlockedLevel;
        btn.disabled = locked;
        btn.style.opacity = locked ? "0.42" : "1";
        btn.style.cursor = locked ? "not-allowed" : "pointer";
    });

    updateHUD();
}

function setupUIEvents() {
    // Main Menu
    document.getElementById("btn-quick-play")?.addEventListener("click", () => {
        setGameState(GAME_STATES.PLAYING, { level: gameState.unlockedLevel, resetRun: true, resetScore: true });
    });
    document.getElementById("btn-play")?.addEventListener("click", () => {
        setGameState(GAME_STATES.LEVEL_SELECT);
    });
    document.getElementById("btn-instructions")?.addEventListener("click", () => {
        setGameState(GAME_STATES.INSTRUCTIONS);
    });
    const btnMenuSound = document.getElementById("btn-menu-sound");
    btnMenuSound?.addEventListener("click", () => {
        const enabled = toggleSound();
        btnMenuSound.textContent = enabled ? "Sound: ON" : "Sound: OFF";
        const hudSound = document.getElementById("btn-sound");
        if (hudSound) hudSound.textContent = btnMenuSound.textContent;
    });
    document.getElementById("btn-credits")?.addEventListener("click", () => {
        setGameState(GAME_STATES.CREDITS);
    });
    document.getElementById("btn-back-from-credits")?.addEventListener("click", () => {
        setGameState(GAME_STATES.MAIN_MENU);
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
    const btnSound = document.getElementById("btn-sound");
    btnSound?.addEventListener("click", () => {
        const enabled = toggleSound();
        btnSound.textContent = enabled ? "Sound: ON" : "Sound: OFF";
    });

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

    // Keyboard Controls (Movement + Pause Toggle)
    window.addEventListener("keydown", (e) => {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) {
            e.preventDefault();
        }
        const key = e.key.toLowerCase();
        if (key === "a" || e.key === "ArrowLeft") input.left = true;
        if (key === "d" || e.key === "ArrowRight") input.right = true;
        if (key === "w" || e.key === "ArrowUp") input.up = true;
        if (key === "s" || e.key === "ArrowDown") input.down = true;

        if ((key === " " || key === "e") && !e.repeat) {
            if (gameState.current === GAME_STATES.PLAYING) {
                startCompression(bellowsList);
            }
        }

        if (e.key === "Escape" || key === "p") {
            if (gameState.current === GAME_STATES.PLAYING) {
                setGameState(GAME_STATES.PAUSED);
            } else if (gameState.current === GAME_STATES.PAUSED) {
                setGameState(GAME_STATES.PLAYING);
            }
        }
    });

    window.addEventListener("keyup", (e) => {
        const key = e.key.toLowerCase();
        if (key === "a" || e.key === "ArrowLeft") input.left = false;
        if (key === "d" || e.key === "ArrowRight") input.right = false;
        if (key === "w" || e.key === "ArrowUp") input.up = false;
        if (key === "s" || e.key === "ArrowDown") input.down = false;
        if (key === " " || key === "e") {
            if (gameState.current === GAME_STATES.PLAYING) {
                const released = releaseCompression(bellowsList);
                if (released) {
                    playBellowsSound();
                    triggerScreenShake(3.5);
                    triggerHearthAirflow(hearthsList, released);
                    rotateSymmetryAxis(symmetryAxes, released.id);
                }
            }
        }
    });

    // Mouse interaction for bellows compression & release
    canvas.addEventListener("mousedown", () => {
        if (gameState.current === GAME_STATES.PLAYING) {
            startCompression(bellowsList);
        }
    });
    window.addEventListener("mouseup", () => {
        if (gameState.current === GAME_STATES.PLAYING) {
            const released = releaseCompression(bellowsList);
            if (released) {
                playBellowsSound();
                triggerScreenShake(3.5);
                triggerHearthAirflow(hearthsList, released);
                rotateSymmetryAxis(symmetryAxes, released.id);
            }
        }
    });

    // Clear held keys if window loses focus to prevent stuck movement
    window.addEventListener("blur", () => {
        input.left = false;
        input.right = false;
        input.up = false;
        input.down = false;
    });
}

function update(dt) {
    if (gameState.current === GAME_STATES.PAUSED) {
        return;
    }
    gameState.time += dt;

    if (gameState.current === GAME_STATES.PLAYING) {
        updateEffects(dt);
        updatePlayer(player, input, dt, ARENA_BOUNDS, OBSTACLES);
        const playerFell = updateFloorTiles(floorTiles, player, dt);
        if (playerFell) {
            const reasonEl = document.getElementById("game-over-reason");
            if (reasonEl) reasonEl.textContent = "You fell through a collapsed floor tile.";
            setGameState(GAME_STATES.GAME_OVER);
            return;
        }
        updateBellows(bellowsList, player, dt);
        updateHearths(hearthsList, dt);
        updateSymmetryAxes(symmetryAxes, gameState.currentLevel, dt);

        // Critical temperature check (extreme overheat >= 520°C)
        const criticalOverheat = hearthsList.some((h) => h.temp >= 520);
        if (criticalOverheat) {
            const reasonEl = document.getElementById("game-over-reason");
            if (reasonEl) reasonEl.textContent = "Critical forge overheat! The sanctum ruptured.";
            setGameState(GAME_STATES.GAME_OVER);
            return;
        }

        // Level timer expiration check
        levelTimeLimit -= dt;
        if (levelTimeLimit <= 0) {
            const reasonEl = document.getElementById("game-over-reason");
            if (reasonEl) reasonEl.textContent = "Time expired before stabilizing the forge.";
            setGameState(GAME_STATES.GAME_OVER);
            return;
        }

        if (areAllHearthsInRange(hearthsList)) {
            holdTimer += dt;
            gameState.score += Math.round(dt * 15);
            const goalSeconds = LEVEL_GOALS[gameState.currentLevel] || 30;
            if (holdTimer >= goalSeconds) {
                gameState.score += 250 * gameState.currentLevel;
                setGameState(gameState.currentLevel >= MAX_LEVELS ? GAME_STATES.VICTORY : GAME_STATES.LEVEL_COMPLETED);
            }
        }
        updateHUD();
    }
}

function render() {
    ctx.save();
    applyScreenShake(ctx);
    renderEnvironment(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, gameState.time, gameState.currentLevel);

    if (gameState.current === GAME_STATES.PLAYING || gameState.current === GAME_STATES.PAUSED) {
        renderFloorTiles(ctx, floorTiles, gameState.time);
        renderSymmetryAxes(ctx, symmetryAxes, gameState.time);
        renderHearths(ctx, hearthsList, bellowsList, gameState.time);
        renderBellows(ctx, bellowsList, gameState.time);
        renderPlayer(ctx, player);
        renderHorrorEffects(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, gameState.time, gameState.currentLevel, hearthsList);

        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "12px 'Courier New', monospace";
        ctx.fillStyle = "#e2e0e5";
        const levelLabel = LEVEL_NAMES[gameState.currentLevel] || `Level ${gameState.currentLevel}`;
        const goalSeconds = LEVEL_GOALS[gameState.currentLevel] || 30;
        const remaining = Math.max(0, Math.ceil(goalSeconds - holdTimer));
        ctx.fillText(
            `${levelLabel} — Keep all hearths in range | Goal: ${remaining}s`,
            CANVAS_WIDTH / 2,
            CANVAS_HEIGHT - 16
        );
        ctx.restore();
    }
    ctx.restore();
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
    onStateChange((nextState, prevState) => {
        if (nextState === GAME_STATES.PLAYING && prevState !== GAME_STATES.PAUSED) {
            startAmbience();
            resetPlayer(player, CANVAS_WIDTH / 2, 440);
            bellowsList = createBellowsSystem(gameState.currentLevel);
            hearthsList = createHearthsSystem(gameState.currentLevel);
            symmetryAxes = createSymmetrySystem(gameState.currentLevel);
            floorTiles = createFloorTiles(gameState.currentLevel);
            holdTimer = 0;
            levelTimeLimit = (LEVEL_GOALS[gameState.currentLevel] || 30) * 2.5;
        }
        syncUI(nextState);
    });
    setupUIEvents();
    setGameState(GAME_STATES.MAIN_MENU);
    requestAnimationFrame(gameLoop);
}

init();
