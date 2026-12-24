// Sound effects for the obstacles, synthesised with Web Audio like the music.
// A tone is [wave, from Hz, to Hz, delay seconds, length seconds, volume];
// the wave "noise" is filtered white noise, with the two frequencies as the filter sweep.
export const SOUNDS = {
  zapper: [["sawtooth", 110, 110, 0, 0.25, 0.3], ["square", 1400, 900, 0, 0.2, 0.1]],
  busH: [["square", 330, 330, 0, 0.18, 0.25], ["square", 415, 415, 0, 0.18, 0.2]],
  busK: [["square", 294, 294, 0, 0.18, 0.25], ["square", 370, 370, 0, 0.18, 0.2]],
  busL: [["square", 262, 262, 0, 0.18, 0.25], ["square", 330, 330, 0, 0.18, 0.2]],
  tram: [["triangle", 1175, 1175, 0, 0.2, 0.5], ["triangle", 1175, 1175, 0.22, 0.3, 0.5]],
  sbahn: [["sawtooth", 440, 440, 0, 0.2, 0.2], ["sawtooth", 554, 554, 0.2, 0.3, 0.2]],
  re: [["sawtooth", 233, 233, 0, 0.45, 0.25], ["sawtooth", 294, 294, 0, 0.45, 0.25]],
  rb: [["sawtooth", 349, 349, 0, 0.25, 0.22], ["sawtooth", 277, 277, 0.25, 0.35, 0.22]],
  rocket: [["square", 880, 880, 0, 0.1, 0.25], ["square", 880, 880, 0.2, 0.1, 0.25]],
  rocketLaunch: [["noise", 400, 3000, 0, 0.6, 0.5]],
  explosion: [["noise", 2500, 80, 0, 0.9, 1], ["sine", 140, 40, 0, 0.6, 0.8]],
  homeless: [["sine", 2100, 2050, 0, 0.08, 0.3], ["sine", 2600, 2550, 0.1, 0.1, 0.25]],
  owl: [["sine", 420, 370, 0, 0.18, 0.5], ["sine", 400, 320, 0.26, 0.35, 0.5]],
  penguin: [["square", 700, 1100, 0, 0.09, 0.2], ["square", 800, 1200, 0.12, 0.09, 0.2]],
  geese: [["sawtooth", 520, 420, 0, 0.12, 0.3], ["sawtooth", 560, 440, 0.16, 0.14, 0.3]],
  bear: [["sawtooth", 130, 65, 0, 0.6, 0.45], ["noise", 500, 150, 0, 0.5, 0.35]],
  equation: [["triangle", 660, 660, 0, 0.09, 0.3], ["triangle", 880, 990, 0.11, 0.15, 0.3]],
  correct: [["triangle", 523, 523, 0, 0.1, 0.5], ["triangle", 659, 659, 0.09, 0.1, 0.5], ["triangle", 1047, 1047, 0.18, 0.25, 0.5]],
  wrong: [["square", 220, 200, 0, 0.2, 0.3], ["square", 165, 110, 0.22, 0.45, 0.3]],
  shield: [["triangle", 1568, 784, 0, 0.35, 0.5]],
  crash: [["noise", 900, 100, 0, 0.35, 0.8], ["sine", 180, 50, 0, 0.35, 0.8]]
};

// A group (geese, several people) should be heard once, not once per member.
const REPEAT_SECONDS = 0.5;
const VOLUME = 0.3;

// Watches one run and names the sounds for what happened since the last call.
export function createSoundTracker() {
  const appeared = new WeakSet();
  const launched = new WeakSet();
  const lastPlayedAt = {};
  let lastBlast = null;
  let lastAnnouncement = null;
  let wasMounted = false;
  let previousLives = 0;
  let wasOver = false;

  return function soundsFor(run) {
    const names = [];
    const add = (name) => {
      if (run.elapsed - (lastPlayedAt[name] ?? -Infinity) < REPEAT_SECONDS) return;
      lastPlayedAt[name] = run.elapsed;
      names.push(name);
    };

    for (const hazard of run.hazards) {
      const isWarning = hazard.warningSeconds > 0;
      const isVisible = hazard.left - (hazard.halfWidth ?? 0) < run.sceneWidth;
      if (!appeared.has(hazard) && (isWarning || isVisible)) {
        appeared.add(hazard);
        add(hazard.kind === "vehicle" ? hazard.vehicle : hazard.kind);
      }
      if (hazard.kind === "rocket" && !isWarning && !launched.has(hazard)) {
        launched.add(hazard);
        add("rocketLaunch");
      }
    }
    if (run.blast && run.blast !== lastBlast) add("explosion");
    if (run.announcement !== lastAnnouncement && run.announcement?.text.startsWith("CORRECT")) add("correct");
    const hasUsedProtection = (wasMounted && !run.isMounted) || run.extraLives < previousLives;
    if (hasUsedProtection && !run.isOver) add("shield");
    // A rocket already has its explosion.
    if (run.isOver && !wasOver && run.crashKind !== "rocket") add(run.crashKind === "equation" ? "wrong" : "crash");

    lastBlast = run.blast;
    lastAnnouncement = run.announcement;
    wasMounted = run.isMounted;
    previousLives = run.extraLives;
    wasOver = run.isOver;
    return names;
  };
}

// Plays through the music's audio context, so that pausing and muting cover both.
export function createSoundPlayer(music) {
  let output = null;
  let noise = null;

  function createNoise(context) {
    const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
    return buffer;
  }

  return function play(name) {
    const context = music.context();
    if (!context || music.isMuted()) return;
    if (!output) {
      output = context.createGain();
      output.gain.value = VOLUME;
      output.connect(context.destination);
      noise = createNoise(context);
    }
    for (const [wave, fromHz, toHz, delay, length, volume] of SOUNDS[name]) {
      const startTime = context.currentTime + delay;
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(volume, startTime);
      envelope.gain.exponentialRampToValueAtTime(0.001, startTime + length);
      envelope.connect(output);

      let source;
      let pitch;
      if (wave === "noise") {
        source = context.createBufferSource();
        source.buffer = noise;
        const filter = context.createBiquadFilter();
        source.connect(filter).connect(envelope);
        pitch = filter.frequency;
      } else {
        source = context.createOscillator();
        source.type = wave;
        source.connect(envelope);
        pitch = source.frequency;
      }
      pitch.setValueAtTime(fromHz, startTime);
      pitch.exponentialRampToValueAtTime(toHz, startTime + length);
      source.start(startTime);
      source.stop(startTime + length);
    }
  };
}
