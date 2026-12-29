/**
 * KALEIDO BELLOWS
 * Phase 4: HTML5 Canvas Setup & Game Loop
 */

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Configure internal canvas resolution
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// UI Screen Elements
const screens = {
    menu: document.getElementById("main-menu"),
    instructions: document.getElementById("instructions-screen"),
    levels: document.getElementById("level-select"),
    hud: document.getElementById("game-hud"),
};

const hudLevel = document.getElementById("hud-level");

// Game State
const gameState = {
    activeScreen: "menu",
    currentLevel: 1,
    time: 0,
    lastTimestamp: 0,
};

function showScreen(screenKey) {
    gameState.activeScreen = screenKey;
    Object.entries(screens).forEach(([key, el]) => {
        if (!el) return;
        el.hidden = key !== screenKey;
    });
}

function setupUIEvents() {
    document.getElementById("btn-play")?.addEventListener("click", () => {
        showScreen("levels");
    });

    document.getElementById("btn-instructions")?.addEventListener("click", () => {
        showScreen("instructions");
    });

    document.getElementById("btn-back-from-instructions")?.addEventListener("click", () => {
        showScreen("menu");
    });

    document.getElementById("btn-back-from-levels")?.addEventListener("click", () => {
        showScreen("menu");
    });

    document.getElementById("btn-pause")?.addEventListener("click", () => {
        showScreen("menu");
    });

    document.querySelectorAll(".level-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const level = Number(btn.dataset.level) || 1;
            gameState.currentLevel = level;
            if (hudLevel) hudLevel.textContent = `Level: ${level}`;
            showScreen("hud");
        });
    });
}

function update(dt) {
    gameState.time += dt;
}

function renderBackground() {
    // Deep gothic void base
    ctx.fillStyle = "#07040c";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle breathing stained-glass aura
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
    setupUIEvents();
    showScreen("menu");
    requestAnimationFrame(gameLoop);
}

init();
