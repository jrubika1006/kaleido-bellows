/**
 * KALEIDO BELLOWS
 * Phase 11: Airflow Networks & Linked Forge Hearths
 */

export function createHearthsSystem() {
    // 4 Forge Hearths positioned in the cathedral corners, linked to specific bellows IDs
    const specs = [
        { id: 0, x: 220, y: 210, linkedBellows: [0, 3], color: "#ff9e3d" }, // North-West: North & West bellows
        { id: 1, x: 580, y: 210, linkedBellows: [0, 1], color: "#e62e50" }, // North-East: North & East bellows
        { id: 2, x: 580, y: 410, linkedBellows: [1, 2], color: "#a855f7" }, // South-East: East & South bellows
        { id: 3, x: 220, y: 410, linkedBellows: [2, 3], color: "#38bdf8" }, // South-West: South & West bellows
    ];

    return specs.map((h) => ({
        ...h,
        radius: 22,
        heat: 0,        // 0..1
        lit: false,
        pulseAnim: 0,
        airflowPackets: [], // traveling airflow packets from bellows -> hearth
    }));
}

export function triggerHearthAirflow(hearths, bellows) {
    if (!bellows) return 0;
    let hitCount = 0;

    for (const h of hearths) {
        if (h.linkedBellows.includes(bellows.id)) {
            hitCount++;
            h.airflowPackets.push({
                fromX: bellows.nodeX,
                fromY: bellows.nodeY,
                t: 0,
                speed: 1.6,
                color: bellows.color,
            });
        }
    }
    return hitCount;
}

export function updateHearths(hearths, dt) {
    for (const h of hearths) {
        if (h.pulseAnim > 0) {
            h.pulseAnim = Math.max(0, h.pulseAnim - dt * 2.5);
        }

        for (let i = h.airflowPackets.length - 1; i >= 0; i--) {
            const p = h.airflowPackets[i];
            p.t += p.speed * dt;
            if (p.t >= 1) {
                h.airflowPackets.splice(i, 1);
                h.heat = Math.min(1, h.heat + 0.5);
                h.lit = h.heat >= 1;
                h.pulseAnim = 1;
            }
        }
    }
}

export function areAllHearthsLit(hearths) {
    return hearths.every((h) => h.lit);
}

export function renderHearths(ctx, hearths, bellowsList, time) {
    const selectedBellows = bellowsList.find((b) => b.selected);

    // 1. Draw animated airflow connection paths from selected bellows to its linked hearths
    for (const h of hearths) {
        const isLinkedToSelected = selectedBellows && h.linkedBellows.includes(selectedBellows.id);
        if (isLinkedToSelected) {
            ctx.save();
            ctx.strokeStyle = selectedBellows.color;
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 6]);
            ctx.lineDashOffset = -time * 36;
            ctx.globalAlpha = 0.75;
            ctx.beginPath();
            ctx.moveTo(selectedBellows.nodeX, selectedBellows.nodeY);
            ctx.lineTo(h.x, h.y);
            ctx.stroke();
            ctx.restore();
        }

        // 2. Draw traveling airflow packets
        for (const p of h.airflowPackets) {
            const px = p.fromX + (h.x - p.fromX) * p.t;
            const py = p.fromY + (h.y - p.fromY) * p.t;
            ctx.save();
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(px, py, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 3. Draw hearth connection & lit indicator ring
        ctx.save();
        if (h.lit || h.heat > 0) {
            ctx.strokeStyle = h.lit ? "#ff9e3d" : h.color;
            ctx.lineWidth = h.lit ? 3.5 : 2;
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.radius + 5 + h.pulseAnim * 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * h.heat);
            ctx.stroke();
        }

        if (isLinkedToSelected) {
            ctx.strokeStyle = selectedBellows.color;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.radius + 10, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }
}
