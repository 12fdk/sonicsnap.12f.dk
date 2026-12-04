#!/usr/bin/env python3
"""Export short MP3 sound samples for the SonicSnap landing page.

Source: /workspace/SonicSnap/ios/SonicSnap/ContentSnapshot/snapshot-sound-<id>.dat
(plain MP3 files). Uses a static ffmpeg binary (via the `static-ffmpeg` uvx package,
no root/sudo needed) to trim each to ~3s and re-encode to a small 64kbps mono MP3.

Run once and commit the output:
    uvx --with static-ffmpeg python3 -I scripts/export-sounds.py
Re-run only when the source sounds change.
"""
import os, shutil, subprocess, glob, sys
import static_ffmpeg

static_ffmpeg.add_paths()
FF = shutil.which("ffmpeg")
if not FF:
    # fall back to the cached static binary location
    import glob as _g
    cands = _g.glob(os.path.expanduser("~/.cache/uv/**/static_ffmpeg/bin/*/ffmpeg"), recursive=True)
    FF = cands[0] if cands else "ffmpeg"
SRC = "/workspace/SonicSnap/ios/SonicSnap/ContentSnapshot"
OUT = "public/audio"
SECONDS = 3.0

def main():
    os.makedirs(OUT, exist_ok=True)
    ids = []
    for src in sorted(glob.glob(os.path.join(SRC, "snapshot-sound-*.dat"))):
        idc = os.path.basename(src).replace("snapshot-sound-", "").replace(".dat", "")
        dst = os.path.join(OUT, f"{idc}.mp3")
        try:
            subprocess.run(
                [FF, "-y", "-i", src, "-t", str(SECONDS),
                 "-ac", "1", "-ar", "22050", "-b:a", "64k", "-q:a", "4",
                 "-acodec", "libmp3lame", dst],
                check=True, capture_output=True,
            )
            kb = os.path.getsize(dst) // 1024
        except Exception as e:
            kb = -1
        ids.append(idc)
        print(f"  {idc}: {kb} KB", file=sys.stderr)
    total = sum(os.path.getsize(os.path.join(OUT, f"{i}.mp3")) for i in ids)
    print(f"{len(ids)} sounds -> {OUT}/  total {total//1024} KB")
    print("HAS_SOUND:", sorted(ids))

if __name__ == "__main__":
    main()
