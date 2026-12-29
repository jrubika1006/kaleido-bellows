/**
 * KALEIDO BELLOWS
 * Phase 7: Procedural Gothic Player Character
 */

export function createPlayer(x = 400, y = 440) {
    return {
        x,
        y,
        radius: 14,
        speed: 210,
        vx: 0,
        vy: 0,
        facing: 1, // 1 = right, -1 = left
        isMoving: false,
        animTime: 0,
    };
}

export function resetPlayer(player, x = 400, y = 440) {
    player.x = x;
    player.y = y;
    player.vx = 0;
    player.vy = 0;
    player.isMoving = false;
    player.animTime = 0;
}

export function updatePlayer(player, input, dt, bounds, obstacles = []) {
    let dx = 0;
    let dy = 0;

    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;

    player.isMoving = dx !== 0 || dy !== 0;

    if (player.isMoving) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        if (dx !== 0) player.facing = dx > 0 ? 1 : -1;
    }

    player.vx = dx * player.speed;
    player.vy = dy * player.speed;

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // Resolve collisions with environmental obstacles (smooth circle-circle push-out)
    for (const obs of obstacles) {
        const ox = player.x - obs.x;
        const oy = player.y - obs.y;
        const dist = Math.hypot(ox, oy);
        const minDist = player.radius + obs.radius;
        if (dist < minDist) {
            const nx = dist > 0.001 ? ox / dist : 1;
            const ny = dist > 0.001 ? oy / dist : 0;
            player.x = obs.x + nx * minDist;
            player.y = obs.y + ny * minDist;
        }
    }

    // Clamp to playable cathedral floor bounds
    player.x = Math.max(bounds.left + player.radius, Math.min(bounds.right - player.radius, player.x));
    player.y = Math.max(bounds.top + player.radius, Math.min(bounds.bottom - player.radius, player.y));

    player.animTime += dt;
}

export function renderPlayer(ctx, player) {
    const t = player.animTime;
    const idleBob = Math.sin(t * 3.2) * 2;
    const walkBob = player.isMoving ? Math.abs(Math.sin(t * 11)) * 3.5 : 0;
    const tilt = player.isMoving ? player.facing * 0.08 * Math.sin(t * 11) : 0;
    const drawY = player.y - walkBob + (player.isMoving ? 0 : idleBob);

    ctx.save();
    ctx.translate(player.x, drawY);
    ctx.rotate(tilt);

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 18 + walkBob * 0.5, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft lantern aura for clear visibility
    const lanternX = player.facing * 12;
    const lanternY = 2;
    const flicker = 0.85 + 0.15 * Math.sin(t * 14);
    const aura = ctx.createRadialGradient(lanternX, lanternY, 2, lanternX, lanternY, 44 * flicker);
    aura.addColorStop(0, "rgba(255, 158, 61, 0.55)");
    aura.addColorStop(0.5, "rgba(255, 107, 26, 0.18)");
    aura.addColorStop(1, "rgba(255, 107, 26, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 44 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Gothic cloak body
    ctx.fillStyle = "#1b0e29";
    ctx.strokeStyle = "#9333ea";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(12, 14);
    ctx.quadraticCurveTo(0, 18, -12, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hooded head
    ctx.fillStyle = "#12081c";
    ctx.beginPath();
    ctx.arc(0, -12, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing eyes
    ctx.fillStyle = "#ff9e3d";
    ctx.beginPath();
    ctx.arc(player.facing * 3, -12, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Handheld lantern
    ctx.fillStyle = "#ff9e3d";
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}
