#!/usr/bin/env python3
"""Genera 15 efectos de sonido cálidos y musicalmente resueltos (WAV mono 44100 Hz 16-bit)."""
import math
import struct
import wave
from pathlib import Path

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "assets" / "sounds"


def clamp(v: float) -> int:
    s = max(-0.98, min(0.98, v))
    return int(s * 32767)


def write_wav(name: str, samples: list[float]) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / name
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = struct.pack(f"<{len(samples)}h", *(clamp(x) for x in samples))
        wf.writeframes(frames)


def mix_note(
    buf: list[float],
    start_s: float,
    dur_s: float,
    freq: float,
    amp: float = 0.30,
    kind: str = "marimba",
    decay: float | None = None,
) -> None:
    start = int(start_s * SR)
    count = int(dur_s * SR)
    while len(buf) < start + count:
        buf.append(0.0)
    attack_s = 0.003
    fade_out_s = min(0.06, dur_s * 0.25)
    for i in range(count):
        t = i / SR
        attack = min(1.0, t / attack_s)
        tail_t = dur_s - t
        tail_fade = min(1.0, max(0.0, tail_t / fade_out_s))
        if kind == "wood":
            d = decay if decay is not None else 24.0
            env = attack * math.exp(-t * d) * tail_fade
            w = (
                math.sin(2 * math.pi * freq * t)
                + 0.30 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t * 14.0)
                + 0.14 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t * 28.0)
            )
        elif kind == "felt":
            d = decay if decay is not None else 5.2
            env = min(1.0, t / 0.006) * math.exp(-t * d) * tail_fade
            w = (
                math.sin(2 * math.pi * freq * t)
                + 0.26 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t * 7.5)
                + 0.08 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t * 14.0)
            )
        elif kind == "pad":
            d = decay if decay is not None else 3.4
            env = min(1.0, t / 0.018) * math.exp(-t * d) * tail_fade
            w = (
                math.sin(2 * math.pi * freq * t)
                + 0.18 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t * 5.0)
                + 0.06 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t * 9.0)
            )
        elif kind == "harp":
            d = decay if decay is not None else 4.2
            env = attack * math.exp(-t * d) * tail_fade
            w = (
                math.sin(2 * math.pi * freq * t)
                + 0.34 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t * 6.8)
                + 0.16 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t * 11.5)
                + 0.05 * math.sin(2 * math.pi * freq * 4.0 * t) * math.exp(-t * 18.0)
            )
        else:  # warm marimba/kalimba chime
            d = decay if decay is not None else 5.4
            env = attack * math.exp(-t * d) * tail_fade
            w = (
                math.sin(2 * math.pi * freq * t)
                + 0.30 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t * 8.5)
                + 0.12 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t * 14.0)
                + 0.05 * math.sin(2 * math.pi * freq * 4.0 * t) * math.exp(-t * 20.0)
            )
        buf[start + i] += amp * env * w


def mix_slide(buf: list[float], start_s: float, dur_s: float, f0: float, f1: float, amp: float = 0.24) -> None:
    start = int(start_s * SR)
    count = int(dur_s * SR)
    while len(buf) < start + count:
        buf.append(0.0)
    phase = 0.0
    for i in range(count):
        p = i / max(1, count - 1)
        freq = f0 + (f1 - f0) * (1 - (1 - p) ** 2)
        phase += 2 * math.pi * freq / SR
        env = math.sin(math.pi * p) ** 0.7 * math.exp(-p * 1.1)
        buf[start + i] += amp * env * (
            math.sin(phase)
            + 0.20 * math.sin(2 * phase)
            + 0.07 * math.sin(3 * phase)
        )


def finalize(buf: list[float], peak: float = 0.86, tail_ms: int = 80) -> list[float]:
    if not buf:
        return [0.0] * int(SR * tail_ms / 1000)
    # Smooth final 25 ms fade-out before zero padding
    fade_n = min(len(buf), int(SR * 0.025))
    for i in range(fade_n):
        buf[-1 - i] *= i / max(1, fade_n)
    m = max((abs(x) for x in buf), default=1.0)
    if m > 0.0001:
        scale = min(1.5, peak / m)
        buf = [x * scale for x in buf]
    return buf + [0.0] * int(SR * tail_ms / 1000)


def main() -> None:
    # 1. tap.wav — warm rounded bamboo-kalimba click (~120 ms + 60 ms tail)
    b: list[float] = []
    mix_note(b, 0.0, 0.12, 660.0, 0.34, "wood", decay=22.0)
    mix_note(b, 0.0, 0.11, 330.0, 0.18, "felt", decay=24.0)
    write_wav("tap.wav", finalize(b, peak=0.72, tail_ms=60))

    # 2. tile.wav — crisp, pleasant pitched marimba pop for placing tiles / selecting options (~140 ms + 60 ms tail)
    b = []
    mix_slide(b, 0.0, 0.085, 440.0, 698.46, 0.28)
    mix_note(b, 0.01, 0.13, 659.25, 0.24, "marimba", decay=14.0)
    write_wav("tile.wav", finalize(b, peak=0.76, tail_ms=60))

    # 3. next.wav — silky, resolved 2-note ascending transition chime for "Continuar" (~220 ms + 80 ms tail)
    b = []
    mix_note(b, 0.00, 0.18, 783.99, 0.24, "marimba", decay=9.5)   # G5
    mix_note(b, 0.06, 0.22, 1046.50, 0.26, "harp", decay=8.0)     # C6
    mix_note(b, 0.06, 0.20, 523.25, 0.10, "pad", decay=9.0)       # soft C5 warmth
    write_wav("next.wav", finalize(b, peak=0.78, tail_ms=80))

    # 4-9. combo_1..6.wav — complete, resolved major / major-9th ascending arpeggios (+ correct.wav alias)
    # combo_1 (C major resolved): C5 -> E5 -> G5 -> C6 + warm C5 cushion
    combos: list[tuple[str, list[tuple[float, float, float, float, str, float | None]]]] = [
        ("combo_1.wav", [
            (0.000, 0.42, 523.25, 0.26, "marimba", 5.8),   # C5
            (0.055, 0.40, 659.25, 0.24, "marimba", 6.0),   # E5
            (0.110, 0.40, 783.99, 0.26, "marimba", 5.8),   # G5
            (0.170, 0.39, 1046.50, 0.34, "harp", 4.6),     # C6 resolved tonic
            (0.170, 0.39, 523.25, 0.16, "pad", 4.8),       # C5 warm cushion
        ]),
        # combo_2 (D major resolved)
        ("combo_2.wav", [
            (0.000, 0.42, 587.33, 0.26, "marimba", 5.6),   # D5
            (0.055, 0.40, 739.99, 0.24, "marimba", 5.8),   # F#5
            (0.110, 0.40, 880.00, 0.26, "marimba", 5.6),   # A5
            (0.170, 0.41, 1174.66, 0.34, "harp", 4.5),     # D6
            (0.170, 0.41, 587.33, 0.16, "pad", 4.6),       # D5
        ]),
        # combo_3 (E major resolved)
        ("combo_3.wav", [
            (0.000, 0.44, 659.25, 0.26, "marimba", 5.4),   # E5
            (0.055, 0.42, 830.61, 0.24, "marimba", 5.6),   # G#5
            (0.110, 0.42, 987.77, 0.26, "marimba", 5.4),   # B5
            (0.170, 0.43, 1318.51, 0.34, "harp", 4.4),     # E6
            (0.170, 0.43, 659.25, 0.16, "pad", 4.5),       # E5
        ]),
        # combo_4 (F major resolved)
        ("combo_4.wav", [
            (0.000, 0.46, 698.46, 0.26, "marimba", 5.2),   # F5
            (0.055, 0.44, 880.00, 0.24, "marimba", 5.4),   # A5
            (0.110, 0.44, 1046.50, 0.26, "marimba", 5.2),  # C6
            (0.170, 0.47, 1396.91, 0.34, "harp", 4.2),     # F6
            (0.170, 0.47, 698.46, 0.17, "pad", 4.2),       # F5
        ]),
        # combo_5 (G major bloom — "¡En racha!")
        ("combo_5.wav", [
            (0.000, 0.70, 392.00, 0.20, "pad", 3.2),       # G4 warm bass
            (0.000, 0.48, 783.99, 0.26, "marimba", 5.0),   # G5
            (0.055, 0.48, 987.77, 0.25, "marimba", 5.0),   # B5
            (0.110, 0.50, 1174.66, 0.27, "marimba", 4.8),  # D6
            (0.175, 0.545, 1567.98, 0.34, "harp", 3.9),    # G6
            (0.175, 0.545, 783.99, 0.18, "pad", 3.8),      # G5 cushion
        ]),
        # combo_6 (C major-9th cascade — "Legendario")
        ("combo_6.wav", [
            (0.000, 0.78, 523.25, 0.18, "pad", 3.0),       # C5 pad
            (0.000, 0.44, 523.25, 0.22, "marimba", 5.0),   # C5
            (0.048, 0.46, 659.25, 0.22, "marimba", 5.0),   # E5
            (0.096, 0.48, 783.99, 0.22, "marimba", 4.8),   # G5
            (0.144, 0.50, 987.77, 0.21, "harp", 4.4),      # B5
            (0.192, 0.52, 1046.50, 0.24, "harp", 4.2),     # C6
            (0.240, 0.54, 1318.51, 0.25, "harp", 3.9),     # E6
            (0.290, 0.53, 1567.98, 0.30, "harp", 3.6),     # G6
        ]),
    ]
    for fname, notes in combos:
        b = []
        for st, du, fr, am, kind, dec in notes:
            mix_note(b, st, du, fr, am, kind, decay=dec)
        normed = finalize(b, peak=0.86, tail_ms=80)
        write_wav(fname, normed)
        if fname == "combo_1.wav":
            write_wav("correct.wav", normed)

    # 10. wrong.wav — grounded, warm resolved low felt-marimba descending cadence (~480 ms + 80 ms tail)
    b = []
    mix_note(b, 0.00, 0.24, 329.63, 0.30, "felt", decay=6.5)   # E4
    mix_note(b, 0.12, 0.36, 261.63, 0.34, "felt", decay=5.2)   # C4
    mix_note(b, 0.12, 0.36, 196.00, 0.20, "pad", decay=4.6)    # G3 warm tail
    write_wav("wrong.wav", finalize(b, peak=0.82, tail_ms=80))

    # 11. chest_shake.wav — tactile warm double-knock rattle (~180 ms + 60 ms tail)
    b = []
    mix_note(b, 0.000, 0.095, 360.0, 0.38, "wood", decay=20.0)
    mix_note(b, 0.000, 0.095, 180.0, 0.18, "felt", decay=20.0)
    mix_note(b, 0.080, 0.100, 480.0, 0.42, "wood", decay=19.0)
    mix_note(b, 0.080, 0.100, 240.0, 0.20, "felt", decay=19.0)
    write_wav("chest_shake.wav", finalize(b, peak=0.82, tail_ms=60))

    # 12. chest_open.wav — sparkling ascending harp cascade + warm major chord resolve (~880 ms + 80 ms tail)
    b = []
    mix_slide(b, 0.0, 0.12, 320.0, 960.0, 0.20)
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]):
        mix_note(b, 0.05 + i * 0.06, 0.50, f, 0.22, "harp", decay=4.0)
    # Warm resolved C major chord bloom
    mix_note(b, 0.35, 0.53, 523.25, 0.18, "pad", decay=3.6)
    mix_note(b, 0.35, 0.53, 659.25, 0.16, "pad", decay=3.8)
    mix_note(b, 0.35, 0.53, 783.99, 0.16, "pad", decay=3.8)
    mix_note(b, 0.35, 0.53, 1046.50, 0.22, "harp", decay=3.5)
    write_wav("chest_open.wav", finalize(b, peak=0.88, tail_ms=80))

    # 13. level_up.wav — triumphant major-9th arpeggio + warm chord pad (~1050 ms + 80 ms tail)
    b = []
    for i, f in enumerate([523.25, 659.25, 783.99, 1174.66]):
        mix_note(b, i * 0.09, 0.72, f, 0.24, "harp", decay=3.6)
    mix_note(b, 0.27, 0.78, 261.63, 0.16, "pad", decay=2.8)
    mix_note(b, 0.27, 0.78, 523.25, 0.16, "pad", decay=3.0)
    mix_note(b, 0.27, 0.78, 659.25, 0.14, "pad", decay=3.2)
    mix_note(b, 0.33, 0.72, 1046.50, 0.26, "marimba", decay=3.4)
    mix_note(b, 0.38, 0.67, 1567.98, 0.18, "harp", decay=3.4)
    write_wav("level_up.wav", finalize(b, peak=0.88, tail_ms=80))

    # 14-15. complete.wav — joyful polyphonic marimba victory fanfare with bass support (~860 ms + 80 ms tail)
    b = []
    seq = [
        (0.00, 0.26, 523.25, 0.26, "marimba", 5.8),
        (0.09, 0.26, 659.25, 0.26, "marimba", 5.8),
        (0.18, 0.26, 783.99, 0.27, "marimba", 5.5),
        (0.28, 0.58, 261.63, 0.20, "pad", 3.4),      # warm C4 bass support
        (0.28, 0.58, 523.25, 0.18, "pad", 3.6),      # C5 pad
        (0.28, 0.58, 659.25, 0.18, "marimba", 3.8),  # E5
        (0.28, 0.58, 783.99, 0.20, "marimba", 3.8),  # G5
        (0.28, 0.58, 1046.50, 0.32, "harp", 3.2),    # C6 bright resolution
    ]
    for st, du, fr, am, kind, dec in seq:
        mix_note(b, st, du, fr, am, kind, decay=dec)
    write_wav("complete.wav", finalize(b, peak=0.88, tail_ms=80))

    print("Generated 15 SFX WAV files in", OUT)


if __name__ == "__main__":
    main()

