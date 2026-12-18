import wave
import struct
import math

sample_rate = 44100

f = wave.open("village-theme.wav", "w")
f.setnchannels(1)
f.setsampwidth(2)
f.setframerate(sample_rate)

# Simple RPG village arpeggio melody
notes = [
    (261.63, 0.25), (329.63, 0.25), (392.00, 0.25), (523.25, 0.25), # C E G C
    (261.63, 0.25), (329.63, 0.25), (392.00, 0.25), (523.25, 0.25),
    (349.23, 0.25), (440.00, 0.25), (523.25, 0.25), (698.46, 0.25), # F A C F
    (349.23, 0.25), (440.00, 0.25), (523.25, 0.25), (698.46, 0.25),
    (392.00, 0.25), (493.88, 0.25), (587.33, 0.25), (783.99, 0.25), # G B D G
    (392.00, 0.25), (493.88, 0.25), (587.33, 0.25), (783.99, 0.25),
    (261.63, 0.25), (329.63, 0.25), (392.00, 0.50),                 # C E G (long)
    (523.25, 0.50), (392.00, 0.50)
]

# Repeat pattern to make an 8-second loop
sequence = notes * 2

for note_freq, note_dur in sequence:
    num_samples = int(sample_rate * note_dur)
    for i in range(num_samples):
        t = float(i) / sample_rate
        # Square wave for retro 8-bit feel
        value = 1 if math.sin(2 * math.pi * note_freq * t) > 0 else -1
        
        # Attack/Decay envelope
        decay = 1.0 - (i / num_samples)
        envelope = decay * decay  # exponential decay for plucky sound
        
        # Add basic bass line note on the root frequency (1 octave down)
        bass_freq = note_freq / 2
        bass_val = 1 if math.sin(2 * math.pi * bass_freq * t) > 0 else -1
        
        # Mix them
        mixed = (value * 0.6) + (bass_val * 0.4)
        sample = int(mixed * 6000 * envelope)
        f.writeframesraw(struct.pack('<h', sample))

f.close()
print("village-theme.wav generated successfully!")
