#!/usr/bin/env python3
"""Sintetiza clips MP3 neuronales offline (edge-tts) a partir de scripts/tts-jobs.json
y genera src/content/generated/audio-map.ts para Expo/Metro.
"""
import asyncio
import hashlib
import json
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
JOBS_PATH = ROOT / "scripts" / "tts-jobs.json"
OUT_DIR = ROOT / "assets" / "tts"
MAP_PATH = ROOT / "src" / "content" / "generated" / "audio-map.ts"


def clip_filename(lang: str, voice: str, text: str) -> str:
    digest = hashlib.sha1(f"{voice}|{text}".encode("utf-8")).hexdigest()[:12]
    return f"{lang}_{digest}.mp3"


async def synth_one(sem: asyncio.Semaphore, fname: str, voice: str, text: str) -> tuple[str, int, bool]:
    out_file = OUT_DIR / fname
    if out_file.exists() and out_file.stat().st_size > 1000:
        return fname, out_file.stat().st_size, False
    async with sem:
        last_err = None
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text=text, voice=voice, rate="+0%")
                await comm.save(str(out_file))
                size = out_file.stat().st_size if out_file.exists() else 0
                if size > 1000:
                    return fname, size, True
                last_err = RuntimeError(f"Output too small ({size} bytes)")
            except Exception as exc:
                last_err = exc
            await asyncio.sleep(0.7 * (attempt + 1))
        raise RuntimeError(f"Failed {fname} ({voice}): {last_err}")


async def main() -> None:
    jobs = json.loads(JOBS_PATH.read_text(encoding="utf-8"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    unique: dict[str, tuple[str, str]] = {}
    for j in jobs:
        fname = clip_filename(j["lang"], j["voice"], j["text"])
        unique[fname] = (j["voice"], j["text"])

    print(f"Synthesizing {len(unique)} unique MP3 clips ({len(jobs)} keys)...")
    sem = asyncio.Semaphore(8)
    tasks = [synth_one(sem, fname, v, t) for fname, (v, t) in sorted(unique.items())]

    done = 0
    created = 0
    total_bytes = 0
    errors = []
    for coro in asyncio.as_completed(tasks):
        try:
            fname, size, was_new = await coro
            done += 1
            if was_new:
                created += 1
            total_bytes += size
            if done % 100 == 0 or done == len(tasks):
                print(f"  Progress: {done}/{len(tasks)} ({created} new, {total_bytes/1024/1024:.2f} MB)")
        except Exception as exc:
            errors.append(str(exc))

    if errors:
        print(f"ERRORS ({len(errors)}):")
        for e in errors[:20]:
            print(" ", e)
        raise SystemExit(1)

    lines = [
        "// Generado automáticamente por scripts/generate-tts.py — no editar a mano.",
        'export type AudioClip = { src: number; gender: "f" | "m"; voice: string; accent?: "us" | "gb" | "au" | "ca" };',
        "",
        "export const AUDIO_MAP: Record<string, AudioClip> = {",
    ]
    seen = set()
    for j in jobs:
        key = j["key"]
        if key in seen:
            continue
        seen.add(key)
        fname = clip_filename(j["lang"], j["voice"], j["text"])
        accent_part = f', accent: "{j["accent"]}"' if j.get("accent") else ""
        key_js = json.dumps(key, ensure_ascii=False)
        voice_js = json.dumps(j["voice"], ensure_ascii=False)
        lines.append(
            f'  {key_js}: {{ src: require("../../../assets/tts/{fname}"), gender: "{j["gender"]}", voice: {voice_js}{accent_part} }},'
        )
    lines.append("};")
    lines.append("")
    MAP_PATH.parent.mkdir(parents=True, exist_ok=True)
    MAP_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"DONE: {len(unique)} MP3 files ({total_bytes/1024/1024:.2f} MB), {len(seen)} keys -> {MAP_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    asyncio.run(main())
