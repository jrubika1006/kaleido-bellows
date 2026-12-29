/**
 * KALEIDO BELLOWS
 * Phase 10: Bellows Compression, Release & Visible Airflow Effects
 */

export const AIRFLOW_STATES = {
    IDLE: "IDLE",
    COMPRESSING: "COMPRESSING",
    RELEASING: "RELEASING",
};

export function createBellowsSystem(level = 1) {
    const allSpecs = [
        { id: 0, label: "North", x: 400, y: 115, nodeX: 400, nodeY: 195, color: "#ff9e3d" },
        { id: 1, label: "East", x: 645, y: 290, nodeX: 495, nodeY: 290, color: "#e62e50" },
        { id: 2, label: "South", x: 400, y: 495, nodeX: 400, nodeY: 385, color: "#a855f7" },
        { id: 3, label: "West", x: 155, y: 290, nodeX: 305, nodeY: 290, color: "#38bdf8" },
    ];

    // Level 1 ("The Silent Rose"): 1 bellows (South)
    // Level 2 ("The Crimson Forge"): 2 bellows (West & East)
    // Level 3 ("The Fractured Sanctum"): 3 bellows (North, East, West)
    let specs = allSpecs;
    if (level === 1) specs = [allSpecs[2]];
    else if (level === 2) specs = [allSpecs[3], allSpecs[1]];
    else if (level === 3) specs = [allSpecs[0], allSpecs[1], allSpecs[3]];

    return specs.map((s) => ({
        ...s,
        radius: 24,
        selected: false,
        airflowState: AIRFLOW_STATES.IDLE,
        compression: 0, // 0 = open, 1 = fully compressed
        charge: 0,      // 0..1 rose-window node charge
        particles: [],  // visible airflow particles along conduit
    }));
}

export function startCompression(bellowsList) {
    const target = bellowsList.find((b) => b.selected);
    if (!target) return null;
    target.airflowState = AIRFLOW_STATES.COMPRESSING;
    return target;
}

export function releaseCompression(bellowsList) {
    let released = null;
    for (const b of bellowsList) {
        if (b.airflowState === AIRFLOW_STATES.COMPRESSING) {
            b.airflowState = AIRFLOW_STATES.RELEASING;
            const power = Math.max(0.25, b.compression);
            b.charge = Math.min(1, b.charge + power * 0.35);

            // Spawn visible airflow particles traveling from bellows to rose-window node
            const count = Math.round(6 + power * 10);
            for (let i = 0; i < count; i++) {
                b.particles.push({
                    t: 0,
                    speed: 1.8 + Math.random() * 1.2,
                    offset: (Math.random() - 0.5) * 10,
                    size: 2 + Math.random() * 2.5,
                });
            }
            released = b;
        }
    }
    return released;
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
    }

    for (const b of bellowsList) {
        b.selected = b === nearest;

        // If player walks away while compressing, release automatically
        if (!b.selected && b.airflowState === AIRFLOW_STATES.COMPRESSING) {
            b.airflowState = AIRFLOW_STATES.RELEASING;
        }

        if (b.airflowState === AIRFLOW_STATES.COMPRESSING) {
            b.compression = Math.min(1, b.compression + dt * 2.2);
        } else if (b.airflowState === AIRFLOW_STATES.RELEASING) {
            b.compression = Math.max(0, b.compression - dt * 4.5);
            if (b.compression === 0 && b.particles.length === 0) {
                b.airflowState = AIRFLOW_STATES.IDLE;
            }
        }

        // Update airflow particles along the conduit
        for (let i = b.particles.length - 1; i >= 0; i--) {
            const p = b.particles[i];
            p.t += p.speed * dt;
            if (p.t >= 1) {
                b.particles.splice(i, 1);
            }
        }
    }
}

export function renderBellows(ctx, bellowsList, time) {
    for (const b of bellowsList) {
        ctx.save();

        // 1. Mechanical conduit
        ctx.strokeStyle = b.selected ? b.color : "rgba(180, 140, 90, 0.55)";
        ctx.lineWidth = b.selected ? 4 : 3;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.nodeX, b.nodeY);
        ctx.stroke();

        // 2. Visible airflow particles traveling along conduit
        const dx = b.nodeX - b.x;
        const dy = b.nodeY - b.y;
        const len = Math.hypot(dx, dy) || 1;
        const perpX = -dy / len;
        const perpY = dx / len;

        for (const p of b.particles) {
            const px = b.x + dx * p.t + perpX * p.offset * (1 - p.t);
            const py = b.y + dy * p.t + perpY * p.offset * (1 - p.t);
            ctx.fillStyle = b.color;
            ctx.globalAlpha = 1 - p.t * 0.6;
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        // 3. Connection node on the rose window
        ctx.fillStyle = b.charge > 0 ? b.color : "#2a1b3d";
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.nodeX, b.nodeY, 7 + b.charge * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 4. Mechanical Bellows Body (animated compression)
        const squeeze = 1 - b.compression * 0.34;
        ctx.translate(b.x, b.y);
        ctx.scale(1, squeeze);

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

        ctx.fillStyle = b.airflowState === AIRFLOW_STATES.COMPRESSING ? "#3d1c36" : "#2b1628";
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-20, -16, 40, 32, 6);
        ctx.fill();
        ctx.stroke();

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
