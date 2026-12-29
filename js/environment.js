/**
 * KALEIDO BELLOWS
 * Phase 6: Stained-Glass Rose Window & Gothic Forge Environment
 */

export const OBSTACLES = [
    { type: "brazier", x: 220, y: 210, radius: 22 },
    { type: "brazier", x: 580, y: 210, radius: 22 },
    { type: "brazier", x: 220, y: 410, radius: 22 },
    { type: "brazier", x: 580, y: 410, radius: 22 },
];

const EMBER_COUNT = 28;
const embers = Array.from({ length: EMBER_COUNT }, (_, i) => ({
    x: (i * 97) % 800,
    y: 600 - ((i * 53) % 600),
    radius: 1 + (i % 3) * 0.7,
    speedY: 14 + (i % 5) * 6,
    drift: (i % 2 === 0 ? 1 : -1) * (6 + (i % 4) * 3),
    phase: i * 0.7,
}));

function drawRoseWindow(ctx, cx, cy, outerRadius, time) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer stained-glass halo
    const halo = ctx.createRadialGradient(0, 0, outerRadius * 0.2, 0, 0, outerRadius * 1.25);
    halo.addColorStop(0, "rgba(147, 51, 234, 0.22)");
    halo.addColorStop(0.6, "rgba(184, 29, 58, 0.14)");
    halo.addColorStop(1, "rgba(5, 3, 8, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, outerRadius * 1.25, 0, Math.PI * 2);
    ctx.fill();

    // 12-fold geometric symmetry petals
    const petals = 12;
    const slowSpin = time * 0.06;
    for (let i = 0; i < petals; i++) {
        const angle = (i * Math.PI * 2) / petals + slowSpin;
        ctx.save();
        ctx.rotate(angle);

        // Outer petal shard
        const shardGrad = ctx.createLinearGradient(0, 0, outerRadius, 0);
        shardGrad.addColorStop(0, "rgba(107, 33, 168, 0.35)");
        shardGrad.addColorStop(0.55, i % 2 === 0 ? "rgba(184, 29, 58, 0.32)" : "rgba(255, 107, 26, 0.24)");
        shardGrad.addColorStop(1, "rgba(18, 8, 28, 0.6)");

        ctx.fillStyle = shardGrad;
        ctx.strokeStyle = "rgba(15, 10, 20, 0.9)";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(28, 0);
        ctx.quadraticCurveTo(outerRadius * 0.55, -26, outerRadius, 0);
        ctx.quadraticCurveTo(outerRadius * 0.55, 26, 28, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    // Concentric lead-came rings
    const rings = [0.32, 0.62, 0.88, 1.0];
    rings.forEach((ratio, idx) => {
        ctx.beginPath();
        ctx.arc(0, 0, outerRadius * ratio, 0, Math.PI * 2);
        ctx.strokeStyle = idx === rings.length - 1 ? "#241430" : "rgba(10, 6, 14, 0.85)";
        ctx.lineWidth = idx === rings.length - 1 ? 5 : 2;
        ctx.stroke();
    });

    // Inner core eye
    const corePulse = 0.5 + 0.5 * Math.sin(time * 2.1);
    const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    coreGrad.addColorStop(0, `rgba(255, 158, 61, ${0.45 + corePulse * 0.25})`);
    coreGrad.addColorStop(0.6, "rgba(184, 29, 58, 0.45)");
    coreGrad.addColorStop(1, "rgba(18, 8, 28, 0.9)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawCathedralAndForge(ctx, width, height, time) {
    // Gothic side pillars
    const pillarWidth = 54;
    const leftGrad = ctx.createLinearGradient(0, 0, pillarWidth, 0);
    leftGrad.addColorStop(0, "#040207");
    leftGrad.addColorStop(1, "rgba(18, 8, 28, 0.2)");
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, pillarWidth, height);

    const rightGrad = ctx.createLinearGradient(width - pillarWidth, 0, width, 0);
    rightGrad.addColorStop(0, "rgba(18, 8, 28, 0.2)");
    rightGrad.addColorStop(1, "#040207");
    ctx.fillStyle = rightGrad;
    ctx.fillRect(width - pillarWidth, 0, pillarWidth, height);

    // Pointed gothic arch silhouette at top
    ctx.strokeStyle = "rgba(42, 22, 60, 0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pillarWidth, height);
    ctx.lineTo(pillarWidth, 160);
    ctx.quadraticCurveTo(width / 2, -20, width - pillarWidth, 160);
    ctx.lineTo(width - pillarWidth, height);
    ctx.stroke();

    // Ancient forge glow along bottom floor
    const forgePulse = 0.5 + 0.5 * Math.sin(time * 2.8);
    const forgeGrad = ctx.createLinearGradient(0, height - 110, 0, height);
    forgeGrad.addColorStop(0, "rgba(7, 4, 12, 0)");
    forgeGrad.addColorStop(0.65, `rgba(184, 29, 58, ${0.14 + forgePulse * 0.08})`);
    forgeGrad.addColorStop(1, `rgba(255, 107, 26, ${0.22 + forgePulse * 0.1})`);
    ctx.fillStyle = forgeGrad;
    ctx.fillRect(0, height - 110, width, 110);
}

function drawEmbers(ctx, width, height, time) {
    embers.forEach((e) => {
        const y = ((e.y - time * e.speedY) % height + height) % height;
        const x = ((e.x + Math.sin(time * 1.2 + e.phase) * e.drift) % width + width) % width;
        const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * 3 + e.phase));

        ctx.fillStyle = `rgba(255, 140, 50, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, e.radius, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawObstacles(ctx, time) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
    OBSTACLES.forEach((obs) => {
        // Stone base
        ctx.fillStyle = "#160c22";
        ctx.strokeStyle = "#4c1d95";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glowing forge coals inside brazier
        const glow = ctx.createRadialGradient(obs.x, obs.y, 2, obs.x, obs.y, obs.radius * 0.85);
        glow.addColorStop(0, `rgba(255, 158, 61, ${0.7 + pulse * 0.25})`);
        glow.addColorStop(0.6, "rgba(184, 29, 58, 0.5)");
        glow.addColorStop(1, "rgba(22, 12, 34, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, obs.radius * 0.85, 0, Math.PI * 2);
        ctx.fill();
    });
}

export function renderEnvironment(ctx, width, height, time, level = 1) {
    // Deep void base (darker in Level 2+)
    ctx.fillStyle = level >= 2 ? "#040207" : "#07040c";
    ctx.fillRect(0, 0, width, height);

    // Central stained-glass rose window
    drawRoseWindow(ctx, width / 2, height / 2 - 10, 210, time);

    // Cracked stained-glass fractures for Level 3+
    if (level >= 3) {
        ctx.save();
        ctx.translate(width / 2, height / 2 - 10);
        ctx.strokeStyle = "rgba(255, 77, 109, 0.35)";
        ctx.lineWidth = 1.5;
        const cracks = [
            [0, 0, -145, -110],
            [0, 0, 160, -85],
            [0, 0, -120, 140],
            [0, 0, 130, 135],
        ];
        cracks.forEach(([x1, y1, x2, y2]) => {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo((x1 + x2) * 0.5 + 12, (y1 + y2) * 0.5 - 10);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        });
        ctx.restore();
    }

    // Cathedral arches & ancient forge hearth glow
    drawCathedralAndForge(ctx, width, height, time);

    // Crimson Forge atmospheric vignette for Level 2+
    if (level >= 2) {
        const vignette = ctx.createRadialGradient(width / 2, height / 2, 160, width / 2, height / 2, 460);
        vignette.addColorStop(0, "rgba(184, 29, 58, 0)");
        vignette.addColorStop(1, "rgba(120, 10, 30, 0.35)");
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, width, height);
    }

    // Environmental obstacles (forge braziers)
    drawObstacles(ctx, time);

    // Atmospheric drifting embers
    drawEmbers(ctx, width, height, time);
}
