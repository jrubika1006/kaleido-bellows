/**
 * KALEIDO BELLOWS
 * Phase 20: Horror Animations, Smoke, Moving Shadows & Screen Shake
 */

let shakeIntensity = 0;

const smokeParticles = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 113) % 800,
    y: 580 - ((i * 47) % 240),
    radius: 14 + (i % 4) * 6,
    speedY: 10 + (i % 3) * 5,
    phase: i * 0.9,
}));

export function triggerScreenShake(amount = 6) {
    shakeIntensity = Math.max(shakeIntensity, amount);
}

export function updateEffects(dt) {
    if (shakeIntensity > 0) {
        shakeIntensity = Math.max(0, shakeIntensity - dt * 18);
    }
}

export function applyScreenShake(ctx) {
    if (shakeIntensity <= 0.1) return;
    const dx = (Math.random() - 0.5) * shakeIntensity * 2;
    const dy = (Math.random() - 0.5) * shakeIntensity * 2;
    ctx.translate(dx, dy);
}

export function renderHorrorEffects(ctx, width, height, time, level, hearths) {
    // 1. Drifting gothic smoke
    for (const s of smokeParticles) {
        const y = ((s.y - time * s.speedY) % height + height) % height;
        const x = s.x + Math.sin(time * 0.8 + s.phase) * 18;
        ctx.fillStyle = level >= 2 ? "rgba(40, 10, 22, 0.16)" : "rgba(25, 14, 40, 0.14)";
        ctx.beginPath();
        ctx.arc(x, y, s.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    // 2. Moving cathedral shadows
    const shadowX = width / 2 + Math.sin(time * 0.55) * 180;
    const shadowGrad = ctx.createRadialGradient(shadowX, height / 2, 30, shadowX, height / 2, 220);
    shadowGrad.addColorStop(0, "rgba(0, 0, 0, 0.28)");
    shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(0, 0, width, height);

    // 3. Flickering light overlay & overheat/danger warning vignette
    const hasOverheat = hearths.some((h) => h.status === "OVERHEAT");
    const flicker = 0.03 + 0.04 * Math.sin(time * 19) * Math.cos(time * 7);
    ctx.fillStyle = `rgba(5, 2, 10, ${Math.max(0, flicker)})`;
    ctx.fillRect(0, 0, width, height);

    if (hasOverheat) {
        const warnAlpha = 0.12 + 0.1 * Math.sin(time * 10);
        const warnGrad = ctx.createRadialGradient(width / 2, height / 2, 180, width / 2, height / 2, 460);
        warnGrad.addColorStop(0, "rgba(230, 46, 80, 0)");
        warnGrad.addColorStop(1, `rgba(230, 46, 80, ${warnAlpha})`);
        ctx.fillStyle = warnGrad;
        ctx.fillRect(0, 0, width, height);
    }
}
