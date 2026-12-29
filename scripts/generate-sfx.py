#!/usr/bin/env python3
"""Genera 14 efectos de sonido cálidos tipo marimba de bambú y chimes musicales (WAV mono 22050 Hz 16-bit)."""
import math
import struct
import wave
from pathlib import Path

SR = 22050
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


def mix_note(buf: list[float], start_s: float, dur_s: float, freq: float, amp: float = 0.35, kind: str = "marimba") -> None:
    start = int(start_s * SR)
    count = int(dur_s * SR)
    while len(buf) < start + count:
        buf.append(0.0)
    for i in range(count):
        t = i / SR
        if kind == "wood":
            attack = min(1.0, t / 0.002)
            env = attack * math.exp(-t * 52.0)
            w = math.sin(2 * math.pi * freq * t) + 0.35 * math.sin(2 * math.pi * freq * 2.4 * t)
        elif kind == "soft":
            attack = min(1.0, t / 0.012)
            env = attack * math.exp(-t * 6.5)
            w = math.sin(2 * math.pi * freq * t) + 0.2 * math.sin(2 * math.pi * freq * 2.0 * t)
        elif kind == "harp":
            attack = min(1.0, t / 0.006)
            env = attack * math.exp(-t * 5.0)
            w = (
                math.sin(2 * math.pi * freq * t)
                + 0.32 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t * 8.0)
                + 0.14 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t * 14.0)
            )
        else:  # marimba/chime
            attack = min(1.0, t / 0.004)
            env = attack * math.exp(-t * 7.8)
            w = (
                math.sin(2 * math.pi * freq * t)
                + 0.28 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t * 12.0)
                + 0.09 * math.sin(2 * math.pi * freq * 4.0 * t) * math.exp(-t * 22.0)
            )
        buf[start + i] += amp * env * w


def mix_slide(buf: list[float], start_s: float, dur_s: float, f0: float, f1: float, amp: float = 0.28) -> None:
    start = int(start_s * SR)
    count = int(dur_s * SR)
    while len(buf) < start + count:
        buf.append(0.0)
    phase = 0.0
    for i in range(count):
        p = i / max(1, count - 1)
        freq = f0 + (f1 - f0) * p
        phase += 2 * math.pi * freq / SR
        env = math.sin(math.pi * p) ** 0.6 * math.exp(-p * 1.4)
        buf[start + i] += amp * env * (math.sin(phase) + 0.18 * math.sin(2 * phase))


def pad_tail(buf: list[float], min_ms: int = 10) -> list[float]:
    n = int(SR * min_ms / 1000)
    return buf + [0.0] * n


def normalize(buf: list[float], peak: float = 0.88) -> list[float]:
    m = max((abs(x) for x in buf), default=1.0)
    if m <= 0.0001:
        return buf
    scale = min(1.4, peak / m) if m > peak else 1.0
    return [x * scale for x in buf]


def main() -> None:
    # tap.wav — warm wooden bamboo click (45 ms)
    b: list[float] = []
    mix_note(b, 0.0, 0.045, 720, 0.42, "wood")
    write_wav("tap.wav", normalize(pad_tail(b)))

    # tile.wav — playful marimba pop for placing word tiles / picking options (75 ms)
    b = []
    mix_slide(b, 0.0, 0.075, 440, 680, 0.36)
    mix_note(b, 0.0, 0.065, 660, 0.16, "wood")
    write_wav("tile.wav", normalize(pad_tail(b)))

    # combo_1..6 — ascending pentatonic/major bamboo chimes
    combos = [
        ("combo_1.wav", [(0.0, 0.24, 523.25, 0.38), (0.06, 0.28, 783.99, 0.32)]),  # C5 -> G5
        ("combo_2.wav", [(0.0, 0.24, 587.33, 0.38), (0.06, 0.28, 880.00, 0.34)]),  # D5 -> A5
        ("combo_3.wav", [(0.0, 0.24, 659.25, 0.38), (0.06, 0.30, 987.77, 0.34)]),  # E5 -> B5
        ("combo_4.wav", [(0.0, 0.26, 783.99, 0.34), (0.05, 0.28, 987.77, 0.26), (0.10, 0.32, 1174.66, 0.32)]),  # G5 B5 D6
        ("combo_5.wav", [(0.0, 0.28, 880.00, 0.34), (0.05, 0.30, 1108.73, 0.26), (0.10, 0.34, 1318.51, 0.32)]),  # A5 C#6 E6
        ("combo_6.wav", [(0.0, 0.30, 1046.50, 0.34), (0.055, 0.34, 1318.51, 0.30), (0.11, 0.42, 1567.98, 0.34)]),  # C6 E6 G6
    ]
    for fname, notes in combos:
        b = []
        for st, du, fr, am in notes:
            mix_note(b, st, du, fr, am, "marimba")
        normed = normalize(pad_tail(b))
        write_wav(fname, normed)
        if fname == "combo_1.wav":
            write_wav("correct.wav", normed)

    # wrong.wav — gentle muted descending low dyad
    b = []
    mix_note(b, 0.0, 0.16, 261.63, 0.32, "soft")
    mix_note(b, 0.09, 0.24, 196.00, 0.34, "soft")
    write_wav("wrong.wav", normalize(pad_tail(b)))

    # chest_shake.wav — tactile wooden double-knock anticipation rattle
    b = []
    mix_note(b, 0.0, 0.055, 380, 0.45, "wood")
    mix_note(b, 0.075, 0.065, 490, 0.48, "wood")
    write_wav("chest_shake.wav", normalize(pad_tail(b)))

    # chest_open.wav — sparkling ascending harp + celebratory pop
    b = []
    mix_slide(b, 0.0, 0.09, 320, 920, 0.22)
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]):
        mix_note(b, 0.04 + i * 0.055, 0.48, f, 0.24, "harp")
    write_wav("chest_open.wav", normalize(pad_tail(b, 20)))

    # level_up.wav — warm triumphant 4-note major-9th arpeggio
    b = []
    for i, f in enumerate([523.25, 659.25, 783.99, 1174.66]):
        mix_note(b, i * 0.085, 0.60, f, 0.28, "harp")
    mix_note(b, 0.30, 0.72, 1046.50, 0.24, "marimba")
    write_wav("level_up.wav", normalize(pad_tail(b, 25)))

    # complete.wav — joyful polyphonic marimba fanfare
    b = []
    seq = [
        (0.00, 0.20, 523.25, 0.28),
        (0.09, 0.20, 659.25, 0.28),
        (0.18, 0.20, 783.99, 0.28),
        (0.28, 0.48, 1046.50, 0.34),
        (0.28, 0.48, 659.25, 0.20),
        (0.28, 0.48, 783.99, 0.22),
    ]
    for st, du, fr, am in seq:
        mix_note(b, st, du, fr, am, "marimba")
    write_wav("complete.wav", normalize(pad_tail(b, 25)))

    print("Generated 14 SFX WAV files in", OUT)


if __name__ == "__main__":
    main()
