"""Lanterns by the Mill — an original 32-bar village air in 6/8.

Offline only: python -m pip install numpy scipy 'soundfile>=0.13'
Run this file to render the stereo loop. All instruments are synthesized here.
"""
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

RATE = 32000
STEP = 0.375  # one eighth note
TAU = 2 * np.pi
rng = np.random.default_rng(29)

# Bass, open strings and upper chord tones, from low to high.
chords = {
    "D": (38, 45, 50, 54, 57, 64),
    "D/F#": (42, 50, 54, 57, 62, 64),
    "G": (43, 50, 55, 59, 62, 69),
    "G6": (43, 50, 52, 59, 62, 67),
    "A": (45, 52, 57, 61, 64, 69),
    "Asus": (45, 52, 57, 62, 64, 69),
    "Bm": (35, 42, 50, 54, 59, 64),
    "F#m": (42, 49, 52, 57, 61, 66),
    "Em": (40, 47, 52, 55, 59, 62),
    "C": (36, 43, 52, 55, 60, 62),
}
harmony = """
D   D/F#  G   Asus   Bm  F#m  G   A
D   G6    Bm  F#m    G   D/F# Em  A
Bm  G     D   A      Em  Bm   C   Asus
D   D/F#  G   A      Bm  Em   G6  Asus
""".split()
# (eighth within bar, MIDI note, length). Leave space for the lute and breaths.
theme = [
    [(1, 69, 1.6), (3, 66, 2.5)],
    [(0, 64, 1), (1, 66, 1.7), (3, 69, 2), (5, 71, 1)],
    [(0, 74, 3.8), (4, 71, 1.6)],
    [(0, 69, 3.5)],
    [(0, 66, 2), (2, 69, 1), (3, 71, 2.5)],
    [(0, 69, 2), (2, 66, 1), (3, 64, 2.5)],
    [(0, 62, 2.8), (3, 59, 1.8), (5, 62, 1)],
    [(0, 64, 3.4)],
]
reply = [
    [(0, 66, 3.6), (4, 69, 1), (5, 71, 1)],
    [(0, 74, 3.2), (3.5, 76, 2.3)],
    [(0, 78, 3.7), (4, 76, 0.9), (5, 74, 1)],
    [(0, 73, 2), (2, 69, 2.6)],
    [(0, 71, 2), (2, 74, 1), (3, 79, 2.7)],
    [(0, 78, 3.8), (4, 74, 1.7)],
    [(0, 71, 2.6), (3, 67, 1.7), (5, 71, 1)],
    [(0, 69, 4.4)],
]
bridge = [
    [(0, 74, 3), (3, 78, 2), (5, 76, 1)],
    [(0, 74, 2.7), (3, 71, 2.6)],
    [(0, 69, 1.9), (2, 66, 1), (3, 69, 2.7)],
    [(0, 73, 3.2), (4, 76, 1.6)],
    [(0, 79, 2.7), (3, 78, 1), (4, 76, 2)],
    [(0, 74, 3.8), (4, 71, 1.7)],
    [(0, 67, 2.6), (3, 72, 1.8), (5, 74, 1)],
    [(0, 76, 3), (3, 74, 1.2), (4.3, 73, 1.3)],
]
return_air = theme[:3] + [
    [(0, 76, 2.8), (3, 73, 2.6)],
    [(0, 74, 3.7), (4, 69, 1.8)],
    [(0, 67, 2), (2, 66, 1), (3, 64, 2.7)],
    [(0, 62, 4.2)],
    [],
]
mix = np.zeros((round(len(harmony) * 6 * STEP * RATE), 2))


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def add(beat, samples, level, pan):
    # Wrap every release, including pickups and reverb tails, into the next cycle.
    start = round((beat * STEP + rng.uniform(-0.014, 0.014)) * RATE) % len(mix)
    balance = np.sqrt([0.5 - pan / 2, 0.5 + pan / 2])
    audio = samples[:, None] * balance * level * rng.uniform(0.91, 1.05)
    count = min(len(samples), len(mix) - start)
    mix[start:start + count] += audio[:count]
    mix[:len(audio) - count] += audio[count:]


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def pluck(note, duration, piano=False):
    # Wound strings have slightly sharp overtones. High partials decay first.
    t = time(duration + (1.35 if piano else 0.48))
    tone = np.zeros_like(t)
    phase = TAU * hz(note) * t
    for n in range(1, 13):
        angle = n * phase * (1 + (0.00009 if piano else 0.000024) * n * n)
        partial = np.sin(angle)
        if piano:
            partial = 0.65 * partial + 0.35 * np.sin(angle * 1.0014)
        weight = np.sin(n * (0.48 if piano else 0.72)) / n ** 1.55
        tone += weight * partial * np.exp(-t * (0.7 + 0.44 * n) * (0.65 if piano else 1.28))
    tone += rng.normal(0, 0.013, len(t)) * np.exp(-t * 100)
    return tone * (1 - np.exp(-t * 220)) * np.exp(-np.maximum(t - duration, 0) * 10)


def flute(note, duration):
    t = time(duration + 0.19)
    # A slight scoop into the note and delayed vibrato on the longer breaths.
    pitch = 1 - 0.012 * np.exp(-t * 36) + 0.0026 * np.sin(31 * t) * np.minimum(1, 2 * t)
    phase = TAU * hz(note) * np.cumsum(pitch) / RATE
    air = signal.lfilter([0.2], [1, -0.8], rng.normal(0, 0.064, len(t)))
    tone = np.sin(phase) + 0.16 * np.sin(2 * phase) + 0.046 * np.sin(3 * phase) + air
    return tone * np.interp(t, [0, 0.1, duration * 0.68, duration, duration + 0.19],
                           [0, 0.83, 1, 0.48, 0])


def bow(note, pad=False):
    t = time(3.35)
    envelope = np.interp(t, [0, 0.54, 1.66, 2.22, 3.35], [0, 0.76, 1, 0.86, 0])
    phase = TAU * hz(note) * (t + 0.000085 * np.sin(28 * t + rng.random() * TAU))
    harmonics = [1, 0.19, 0.07] if pad else [1, 0.47, 0.32, 0.19, 0.12, 0.08, 0.045, 0.026]
    wave = sum(amp * np.sin(n * phase * rng.uniform(0.997, 1.003) + rng.random() * TAU)
               for n, amp in enumerate(harmonics, 1))
    return wave * envelope**2


def arrange():
    patterns = [[0, 2, 3, 4, 3, 2], [0, 1, 4, 3, 2, 4], [0, 2, 4, 5, 4, 3], [0, 2, 3, 4]]
    for bar, name in enumerate(harmony):
        beat, chord = bar * 6, chords[name]
        energy = [0.78, 0.93, 1, 0.81][bar // 8]
        for i, string in enumerate(patterns[bar % 4]):
            if bar >= 30 and i in (2, 4, 5):
                continue
            level = [0.83, 0.37, 0.45, 0.56, 0.36, 0.32][i]
            add(beat + i, pluck(chord[string], 1.55 if i == 0 else 0.83),
                energy * level, -0.32 + string * 0.045)
        # Three gently moving string voices with a soft octave halo.
        for i, pan in [(0, 0.06), (2, -0.54), (3, 0.48)]:
            add(beat - 0.68, bow(chord[i]), energy * (0.155 if i == 0 else 0.083), pan)
        add(beat - 0.72, bow(chord[4] + 12, True), 0.041, 0.33)
        if 7 <= bar < 29:
            # Soft frame drum and brushed skin mark the two pulses of the bar.
            t = time(0.55)
            drum = np.sin(TAU * (79 * t + 1.35 * (1 - np.exp(-31 * t))))
            add(beat, drum * np.exp(-11 * t) * (1 - np.exp(-240 * t)), 0.125, 0)
            brush = np.diff(rng.normal(size=len(t) + 1))
            add(beat + 3, brush * (1 - np.exp(-70 * t)) * np.exp(-20 * t), 0.014, 0.28)
        if 8 <= bar < 24:
            for i, string in [(0, 3), (3, 4)]:
                add(beat + i, pluck(chord[string], 1.4, True), 0.37, 0.34)
        for at, note, length in (theme + reply + bridge + return_air)[bar]:
            if 8 <= bar < 16 or 20 <= bar < 24:
                add(beat + at, flute(note, STEP * length), 0.194, -0.11)
            else:
                add(beat + at, pluck(note, STEP * length, True), 0.76, 0.22)
    for bar, pitch in [(3, 76), (7, 73), (15, 76), (23, 81), (30, 74)]:
        add(bar * 6 + 4.5, pluck(pitch, 1.12, True), 0.35, 0.49)


def render():
    arrange()
    # Independent, darkened room responses with a short pre-delay.
    dry = mix.mean(axis=1)
    t = time(2.9)
    for channel in mix.T:
        ir = rng.normal(size=len(t)) * np.exp(-2.64 * t) * np.minimum(t * 12, 1)
        ir[t < 0.027] = 0
        ir = signal.lfilter([0.32], [1, -0.68], ir)
        wet = signal.fftconvolve(dry, ir / np.linalg.norm(ir))
        channel += 0.32 * wet[:len(channel)]
        channel[:len(wet) - len(channel)] += 0.32 * wet[len(channel):]
    master = np.tanh(mix * 1.15)
    master *= min(0.82 / np.max(np.abs(master)), 0.119 / np.sqrt(np.mean(master**2)))
    path = Path(__file__).resolve().parents[1] / 'public' / 'village-theme.mp3'
    sf.write(path, master, RATE, format='MP3', bitrate_mode='CONSTANT', compression_level=0.5)
    print(f'{path.name}: {len(master) / RATE:g}s, {path.stat().st_size / 1e6:.2f} MB, '
          f'{10 * np.log10(np.mean(master**2)):.1f} dBFS RMS')


if __name__ == '__main__':
    render()
