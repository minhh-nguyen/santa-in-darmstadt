// Christmas carols synthesised with Web Audio, so there are no sound files to load.
// All three melodies are traditional and in the public domain.
// Notation: pitch and length in beats, for example "F#4:0.5".
export const SONGS = [
  {
    name: "Jingle Bells",
    beatsPerMinute: 200,
    notes: `E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:0.5 E5:4
      F5:1 F5:1 F5:1.5 F5:0.5 F5:1 E5:1 E5:1 E5:0.5 E5:0.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2
      E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:0.5 E5:4
      F5:1 F5:1 F5:1.5 F5:0.5 F5:1 E5:1 E5:1 E5:0.5 E5:0.5 G5:1 G5:1 F5:1 D5:1 C5:4`
  },
  {
    name: "We Wish You a Merry Christmas",
    beatsPerMinute: 160,
    notes: `D4:1 G4:1 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4:1 E4:1 E4:1
      A4:1 A4:0.5 B4:0.5 A4:0.5 G4:0.5 F#4:1 D4:1 D4:1
      B4:1 B4:0.5 C5:0.5 B4:0.5 A4:0.5 G4:1 E4:1 D4:0.5 D4:0.5 E4:1 A4:1 F#4:1 G4:2
      D4:1 G4:1 G4:1 G4:1 F#4:2 F#4:1 G4:1 F#4:1 E4:1 D4:2 A4:1
      B4:1 A4:1 G4:1 D5:1 D4:1 D4:0.5 D4:0.5 E4:1 A4:1 F#4:1 G4:3`
  },
  {
    name: "Deck the Halls",
    beatsPerMinute: 140,
    notes: `G5:1.5 F5:0.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:0.5 E5:0.5 F5:0.5 D5:0.5 E5:1.5 D5:0.5 C5:1 B4:1 C5:2
      G5:1.5 F5:0.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:0.5 E5:0.5 F5:0.5 D5:0.5 E5:1.5 D5:0.5 C5:1 B4:1 C5:2
      D5:1.5 E5:0.5 F5:1 D5:1 E5:1.5 F5:0.5 G5:1 D5:1 E5:0.5 F#5:0.5 G5:1 A5:0.5 B5:0.5 C6:1 B5:1 A5:1 G5:2
      G5:1.5 F5:0.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 A5:0.5 A5:0.5 A5:0.5 A5:0.5 G5:1.5 F5:0.5 E5:1 D5:1 C5:2`
  }
];

const SEMITONES = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
const VOLUME = 0.12;
const PAUSE_BETWEEN_SONGS = 1.2;

export function parseSong(notes) {
  return notes.trim().split(/\s+/).map((note) => {
    const match = note.match(/^([A-G]#?)(\d):(\d+(?:\.\d+)?)$/);
    if (!match) throw new Error(`Bad note "${note}"`);
    const [, pitch, octave, beats] = match;
    // MIDI numbering, where 69 is the A at 440 Hz.
    const midi = 12 * (Number(octave) + 1) + SEMITONES[pitch];
    return { frequency: 440 * 2 ** ((midi - 69) / 12), beats: Number(beats) };
  });
}

// A random song that is never the one that has just played.
export function pickNextSong(previousIndex, random = Math.random) {
  const choices = SONGS.map((_, index) => index).filter((index) => index !== previousIndex);
  return choices[Math.floor(random() * choices.length)];
}

export function createMusic() {
  let context = null;
  let output = null;
  let songIndex = -1;
  let isMuted = false;

  // A soft bell-like tone: quick attack, then fading out.
  function playNote(frequency, startTime, length) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0, startTime);
    envelope.gain.linearRampToValueAtTime(1, startTime + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + length);
    oscillator.connect(envelope).connect(output);
    oscillator.start(startTime);
    oscillator.stop(startTime + length);
    return oscillator;
  }

  function playNextSong() {
    songIndex = pickNextSong(songIndex);
    const { notes, beatsPerMinute } = SONGS[songIndex];
    let startTime = context.currentTime + PAUSE_BETWEEN_SONGS;
    let lastNote = null;
    for (const { frequency, beats } of parseSong(notes)) {
      const length = beats * 60 / beatsPerMinute;
      lastNote = playNote(frequency, startTime, length);
      startTime += length;
    }
    lastNote.onended = playNextSong;
  }

  // Browsers only allow sound after a click or key press, so call this from one.
  function start() {
    if (!context) {
      const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContextClass) return; // The game works without sound.
      context = new AudioContextClass();
      output = context.createGain();
      output.gain.value = isMuted ? 0 : VOLUME;
      output.connect(context.destination);
      playNextSong();
    }
    context.resume();
  }

  // Suspending stops the audio clock, so the song continues where it was.
  function pause() {
    context?.suspend();
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (output) output.gain.value = isMuted ? 0 : VOLUME;
  }

  return { start, pause, toggleMute, context: () => context, isMuted: () => isMuted };
}
