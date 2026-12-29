/**
 * KALEIDO BELLOWS
 * Phase 1: Project Initialization
 */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function renderInitScreen() {
    ctx.fillStyle = "#0b0a0e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#c92a42";
    ctx.font = "bold 36px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("KALEIDO BELLOWS", canvas.width / 2, canvas.height / 2 - 16);

    ctx.fillStyle = "#8a8494";
    ctx.font = "14px 'Courier New', monospace";
    ctx.fillText("Phase 1: Project Initialized", canvas.width / 2, canvas.height / 2 + 20);
}

renderInitScreen();
