/**
 * KALEIDO BELLOWS
 * Phase 20: Procedural Web Audio Horror Ambience & Sound Toggle
 */

let audioCtx = null;
let droneOsc = null;
let droneGain = null;
let isMuted = false;

function ensureAudio() {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return false;
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
    return true;
}

export function startAmbience() {
    if (isMuted || !ensureAudio() || droneOsc) return;

    droneOsc = audioCtx.createOscillator();
    droneGain = audioCtx.createGain();

    droneOsc.type = "sawtooth";
    droneOsc.frequency.value = 55; // Deep gothic bass drone (A1)

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 140;

    droneGain.gain.value = 0.04;

    droneOsc.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(audioCtx.destination);
    droneOsc.start();
}

export function playBellowsSound() {
    if (isMuted || !ensureAudio()) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(130, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(65, audioCtx.currentTime + 0.18);

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
}

export function toggleSound() {
    isMuted = !isMuted;
    if (droneGain && audioCtx) {
        droneGain.gain.setValueAtTime(isMuted ? 0 : 0.04, audioCtx.currentTime);
    }
    if (!isMuted) {
        startAmbience();
    }
    return !isMuted;
}

export function isSoundEnabled() {
    return !isMuted;
}
