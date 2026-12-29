/**
 * KALEIDO BELLOWS
 * Phase 9: Symmetry Shard Bellows Mechanism
 */

const CENTER_X = 400;
const CENTER_Y = 290;

export function createBellowsSystem() {
    const specs = [
        { id: 0, label: "North", x: 400, y: 115, nodeX: 400, nodeY: 195, color: "#ff9e3d" },
        { id: 1, label: "East", x: 645, y: 290, nodeX: 495, nodeY: 290, color: "#e62e50" },
        { id: 2, label: "South", x: 400, y: 495, nodeX: 400, nodeY: 385, color: "#a855f7" },
        { id: 3, label: "West", x: 155, y: 290, nodeX: 305, nodeY: 290, color: "#38bdf8" },
    ];

    return specs.map((s) => ({
        ...s,
        radius: 24,
        selected: false,
        charge: 0, // 0..1
        pumpAnim: 0,
    }));
}

export function updateBellows(bellowsList, player, dt) {
    let nearest = null;
    let minDist = Infinity;

    for (const b of bellowsList) {
        const d = Math.hypot(player.x - b.x, player.y - b.y);
        if (d < 62 && d < minDist) {
            minDist = d;
            nearest = b;
        }
        if (b.pumpAnim > 0) {
            b.pumpAnim = Math.max(0, b.pumpAnim - dt * 3.5);
        }
    }

    for (const b of bellowsList) {
        b.selected = b === nearest;
    }
}

export function pumpSelectedBellows(bellowsList) {
    const target = bellowsList.find((b) => b.selected);
    if (!target) return null;

    target.pumpAnim = 1;
    target.charge = Math.min(1, target.charge + 0.25);
    return target;
}

export function renderBellows(ctx, bellowsList, time) {
    for (const b of bellowsList) {
        // 1. Visible mechanical conduit connecting bellows to stained-glass symmetry node
        ctx.save();
        ctx.strokeStyle = b.selected ? b.color : "rgba(180, 140, 90, 0.55)";
        ctx.lineWidth = b.selected ? 4 : 3;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.nodeX, b.nodeY);
        ctx.stroke();

        // Connection node on the rose window
        ctx.fillStyle = b.charge > 0 ? b.color : "#2a1b3d";
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.nodeX, b.nodeY, 7 + b.charge * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 2. Mechanical Bellows Body (distinguishable bronze/crimson/gold)
        const squeeze = 1 - b.pumpAnim * 0.22;
        ctx.translate(b.x, b.y);
        ctx.scale(1, squeeze);

        // Selection ring
        if (b.selected) {
            const pulse = 0.6 + 0.4 * Math.sin(time * 6);
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 2.5;
            ctx.globalAlpha = pulse;
            ctx.beginPath();
            ctx.arc(0, 0, b.radius + 7, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        // Accordion pleats
        ctx.fillStyle = "#2b1628";
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-20, -16, 40, 32, 6);
        ctx.fill();
        ctx.stroke();

        // Mechanical ribs
        ctx.strokeStyle = "rgba(212, 175, 55, 0.65)";
        ctx.lineWidth = 1.5;
        for (let ry = -8; ry <= 8; ry += 8) {
            ctx.beginPath();
            ctx.moveTo(-16, ry);
            ctx.lineTo(16, ry);
            ctx.stroke();
        }

        // Central Symmetry Shard Core
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(8, 0);
        ctx.lineTo(0, 9);
        ctx.lineTo(-8, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}
