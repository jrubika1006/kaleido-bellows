/**
 * KALEIDO BELLOWS
 * Phase 16: Unstable Floor Tiles (Advanced Levels 3 & 4)
 */

export function createFloorTiles(level = 1) {
    // Levels 1 & 2 have stable floor tiles
    if (level < 3) return [];

    const positions = [
        { x: 280, y: 270 },
        { x: 520, y: 270 },
        { x: 280, y: 360 },
        { x: 520, y: 360 },
    ];

    if (level === 4) {
        positions.push({ x: 400, y: 205 }, { x: 400, y: 395 });
    }

    return positions.map((pos, idx) => ({
        id: idx,
        x: pos.x,
        y: pos.y,
        size: 52,
        state: "INTACT", // "INTACT" | "CRACKING" | "COLLAPSED"
        crackProgress: 0, // 0..1
        collapseTimer: 2.0,
        cooldown: 0,
    }));
}

export function updateFloorTiles(tiles, player, dt) {
    let playerFell = false;

    for (const tile of tiles) {
        const half = tile.size / 2;
        const playerOnTile =
            Math.abs(player.x - tile.x) < half + player.radius * 0.35 &&
            Math.abs(player.y - tile.y) < half + player.radius * 0.35;

        if (tile.state === "INTACT") {
            if (playerOnTile) {
                tile.state = "CRACKING";
                tile.collapseTimer = 2.0;
                tile.crackProgress = 0;
            }
        } else if (tile.state === "CRACKING") {
            tile.collapseTimer = Math.max(0, tile.collapseTimer - dt);
            tile.crackProgress = 1 - tile.collapseTimer / 2.0;

            if (tile.collapseTimer <= 0) {
                tile.state = "COLLAPSED";
                tile.cooldown = 3.0;
                if (playerOnTile) {
                    playerFell = true;
                }
            }
        } else if (tile.state === "COLLAPSED") {
            if (playerOnTile) {
                playerFell = true;
            }
            tile.cooldown -= dt;
            if (tile.cooldown <= 0) {
                tile.state = "INTACT";
                tile.crackProgress = 0;
                tile.collapseTimer = 2.0;
            }
        }
    }

    return playerFell;
}

export function renderFloorTiles(ctx, tiles, time) {
    if (!tiles.length) return;
    const warnPulse = 0.5 + 0.5 * Math.sin(time * 12);

    for (const tile of tiles) {
        const half = tile.size / 2;
        const shakeX = tile.state === "CRACKING" ? (Math.random() - 0.5) * 2.5 : 0;
        const shakeY = tile.state === "CRACKING" ? (Math.random() - 0.5) * 2.5 : 0;

        ctx.save();
        ctx.translate(tile.x + shakeX, tile.y + shakeY);

        if (tile.state === "COLLAPSED") {
            // Collapsed void pit
            ctx.fillStyle = "rgba(3, 1, 6, 0.95)";
            ctx.strokeStyle = "rgba(230, 46, 80, 0.45)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(-half, -half, tile.size, tile.size, 6);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
            continue;
        }

        // Unstable stone slab (distinct from normal dark floor)
        ctx.fillStyle = tile.state === "CRACKING" ? "rgba(65, 16, 36, 0.78)" : "rgba(34, 18, 48, 0.72)";
        ctx.strokeStyle =
            tile.state === "CRACKING"
                ? `rgba(255, 77, 109, ${0.6 + warnPulse * 0.4})`
                : "rgba(168, 85, 247, 0.55)";
        ctx.lineWidth = tile.state === "CRACKING" ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(-half, -half, tile.size, tile.size, 6);
        ctx.fill();
        ctx.stroke();

        // Subtle baseline fracture mark
        ctx.strokeStyle = "rgba(255, 107, 26, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-half + 8, -half + 8);
        ctx.lineTo(0, 0);
        ctx.lineTo(half - 10, half - 8);
        ctx.stroke();

        // Progressive crack animation when stepped on
        if (tile.state === "CRACKING") {
            const p = tile.crackProgress;
            ctx.strokeStyle = `rgba(255, 158, 61, ${0.7 + warnPulse * 0.3})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-half * p, half * 0.7 * p);
            ctx.moveTo(0, 0);
            ctx.lineTo(half * 0.85 * p, -half * 0.75 * p);
            ctx.stroke();

            // Warning indicator with 2-second countdown
            ctx.fillStyle = "#ff4d6d";
            ctx.font = "bold 11px 'Courier New', monospace";
            ctx.textAlign = "center";
            ctx.fillText(`${tile.collapseTimer.toFixed(1)}s`, 0, -half - 5);
        }

        ctx.restore();
    }
}
