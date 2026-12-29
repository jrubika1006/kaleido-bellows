/**
 * KALEIDO BELLOWS
 * Phase 13: Symmetry-Axis Alignment Mechanics
 */

const CENTER_X = 400;
const CENTER_Y = 290;

export function createSymmetrySystem(level = 1) {
    chaosTimer = 0;
    // Level 1 ("The Silent Rose"): 1 simple symmetry axis
    if (level === 1) {
        return [{ id: 2, targetDeg: 180, currentDeg: 270, stepDeg: 90, aligned: false }];
    }

    const stepDeg = level >= 3 ? 45 : 90;
    const totalSteps = 360 / stepDeg;
    const misalignedCount = Math.min(4, level + 1);

    const baseAngles = [0, 90, 180, 270];
    return baseAngles.map((targetDeg, idx) => {
        const isMisaligned = idx < misalignedCount;
        const offsetSteps = isMisaligned ? 1 + (idx % (totalSteps - 1)) : 0;
        const currentDeg = (targetDeg + offsetSteps * stepDeg) % 360;

        return {
            id: idx,
            targetDeg,
            currentDeg,
            stepDeg,
            aligned: currentDeg === targetDeg,
        };
    });
}

export function rotateSymmetryAxis(axes, bellowsId) {
    const axis = axes.find((a) => a.id === bellowsId);
    if (!axis) return false;

    axis.currentDeg = (axis.currentDeg + axis.stepDeg) % 360;
    axis.aligned = axis.currentDeg === axis.targetDeg;
    return axis.aligned;
}

export function areAllAxesAligned(axes) {
    return axes.every((a) => a.aligned);
}

let chaosTimer = 0;
export function updateSymmetryAxes(axes, level, dt) {
    if (level < 4) return;
    chaosTimer += dt;
    if (chaosTimer >= 10) {
        chaosTimer = 0;
        const target = axes[Math.floor(Math.random() * axes.length)];
        if (target) {
            target.currentDeg = (target.currentDeg + target.stepDeg) % 360;
            target.aligned = target.currentDeg === target.targetDeg;
        }
    }
}

export function renderSymmetryAxes(ctx, axes, time) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 5);

    ctx.save();
    ctx.translate(CENTER_X, CENTER_Y);

    for (const axis of axes) {
        const targetRad = (axis.targetDeg * Math.PI) / 180;
        const currentRad = (axis.currentDeg * Math.PI) / 180;

        // Target alignment notch on outer ring
        ctx.save();
        ctx.rotate(targetRad);
        ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -138);
        ctx.lineTo(0, -156);
        ctx.stroke();
        ctx.restore();

        // Active symmetry shard axis
        ctx.save();
        ctx.rotate(currentRad);
        ctx.strokeStyle = axis.aligned
            ? "#22c55e"
            : `rgba(230, 46, 80, ${0.55 + pulse * 0.45})`;
        ctx.lineWidth = axis.aligned ? 3 : 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(0, -135);
        ctx.stroke();

        // Alignment indicator jewel at tip
        ctx.fillStyle = axis.aligned ? "#22c55e" : "#e62e50";
        ctx.beginPath();
        ctx.arc(0, -135, axis.aligned ? 5 : 4 + pulse * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    ctx.restore();
}
