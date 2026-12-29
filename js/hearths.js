/**
 * KALEIDO BELLOWS
 * Phase 12: Forge Temperature Management & Overheat/Cooling Warnings
 */

export function createHearthsSystem(level = 1) {
    // Level 1 ("The Silent Rose"): 2 linked hearths connected to South bellows (id: 2)
    // Level 2 ("The Crimson Forge"): 3 linked hearths connected to West (3) & East (1) bellows
    let specs;
    if (level === 1) {
        specs = [
            { id: 0, x: 220, y: 290, linkedBellows: [2], color: "#ff9e3d", targetMin: 240, targetMax: 380 },
            { id: 1, x: 580, y: 290, linkedBellows: [2], color: "#a855f7", targetMin: 240, targetMax: 380 },
        ];
    } else if (level === 2) {
        specs = [
            { id: 0, x: 220, y: 210, linkedBellows: [3], color: "#ff9e3d", targetMin: 260, targetMax: 370 },
            { id: 1, x: 580, y: 210, linkedBellows: [1], color: "#e62e50", targetMin: 270, targetMax: 380 },
            { id: 2, x: 400, y: 430, linkedBellows: [1, 3], color: "#a855f7", targetMin: 280, targetMax: 390 },
        ];
    } else {
        specs = [
            { id: 0, x: 220, y: 210, linkedBellows: [0, 3], color: "#ff9e3d", targetMin: 240, targetMax: 380 },
            { id: 1, x: 580, y: 210, linkedBellows: [0, 1], color: "#e62e50", targetMin: 260, targetMax: 400 },
            { id: 2, x: 580, y: 410, linkedBellows: [1, 2], color: "#a855f7", targetMin: 250, targetMax: 390 },
            { id: 3, x: 220, y: 410, linkedBellows: [2, 3], color: "#38bdf8", targetMin: 230, targetMax: 370 },
        ];
    }

    const coolRate = level >= 4 ? 16 : level >= 2 ? 13 : 9;

    return specs.map((h) => ({
        ...h,
        radius: 22,
        temp: 180,          // Current temperature (°C)
        maxTemp: 550,
        coolRate,           // °C per second natural cooling
        status: "COOLING",  // "COOLING" | "OPTIMAL" | "OVERHEAT"
        pulseAnim: 0,
        airflowPackets: [],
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
                heatBoost: 75 + Math.round(bellows.charge * 35),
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

        // Natural cooling
        h.temp = Math.max(20, h.temp - h.coolRate * dt);

        // Process arriving airflow packets
        for (let i = h.airflowPackets.length - 1; i >= 0; i--) {
            const p = h.airflowPackets[i];
            p.t += p.speed * dt;
            if (p.t >= 1) {
                h.airflowPackets.splice(i, 1);
                h.temp = Math.min(h.maxTemp, h.temp + p.heatBoost);
                h.pulseAnim = 1;
            }
        }

        // Evaluate temperature status
        if (h.temp < h.targetMin) {
            h.status = "COOLING";
        } else if (h.temp > h.targetMax) {
            h.status = "OVERHEAT";
        } else {
            h.status = "OPTIMAL";
        }
    }
}

export function areAllHearthsInRange(hearths) {
    return hearths.every((h) => h.status === "OPTIMAL");
}

export function renderHearths(ctx, hearths, bellowsList, time) {
    const selectedBellows = bellowsList.find((b) => b.selected);
    const warnPulse = 0.5 + 0.5 * Math.sin(time * 8);

    for (const h of hearths) {
        const isLinkedToSelected = selectedBellows && h.linkedBellows.includes(selectedBellows.id);

        // 1. Animated airflow connection path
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

        // 2. Traveling airflow packets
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

        // 3. Temperature status ring & warning highlight
        ctx.save();
        let ringColor = "#22c55e"; // OPTIMAL
        if (h.status === "COOLING") ringColor = `rgba(56, 189, 248, ${0.45 + warnPulse * 0.45})`;
        if (h.status === "OVERHEAT") ringColor = `rgba(230, 46, 80, ${0.55 + warnPulse * 0.45})`;

        ctx.strokeStyle = ringColor;
        ctx.lineWidth = h.status === "OPTIMAL" ? 3 : 3.5;
        const fillRatio = Math.min(1, h.temp / h.maxTemp);
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius + 5 + h.pulseAnim * 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fillRatio);
        ctx.stroke();

        if (isLinkedToSelected) {
            ctx.strokeStyle = selectedBellows.color;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.radius + 10, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 4. Live temperature & target range readout
        ctx.textAlign = "center";
        ctx.font = "bold 11px 'Courier New', monospace";
        ctx.fillStyle = h.status === "OVERHEAT" ? "#ff4d6d" : h.status === "COOLING" ? "#7dd3fc" : "#86efac";
        ctx.fillText(`${Math.round(h.temp)}°C`, h.x, h.y - 30);

        ctx.font = "10px 'Courier New', monospace";
        ctx.fillStyle = "#b39ec4";
        ctx.fillText(`${h.targetMin}-${h.targetMax}`, h.x, h.y + 38);

        if (h.status !== "OPTIMAL") {
            ctx.font = "bold 9px 'Courier New', monospace";
            ctx.fillStyle = h.status === "OVERHEAT" ? "#ff4d6d" : "#38bdf8";
            ctx.fillText(h.status === "OVERHEAT" ? "! OVERHEAT !" : "! COOLING !", h.x, h.y - 42);
        }

        ctx.restore();
    }
}
