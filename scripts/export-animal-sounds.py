#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow", "pillow-heif", "static-ffmpeg"]
# ///
"""Export the sounds and pictures of the /animal-sounds/ page.

Reads src/data/animal-sounds.json and downloads each item's media (read-only, public) from
the app's Appwrite storage, then writes
  public/audio/animals/<id>.mp3   at most 4.5 s, mono, 48 kbps, short fades, about -16 LUFS
  public/img/items/<image>.webp   400x400, only when the site does not have the picture yet

Per sound in the JSON: `item` (the app's item id), `start` (seconds into the source, for long
recordings), `repeat` + `gap` (a single bark or oink is played two or three times).

Run and commit the output; re-run only when the list or the app's media change:
    uv run scripts/export-animal-sounds.py [id ...]
"""
import io, json, re, shutil, subprocess, sys, tempfile, urllib.request
from pathlib import Path

import pillow_heif
import static_ffmpeg
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
AUDIO, IMAGES = ROOT / "public/audio/animals", ROOT / "public/img/items"
MEDIA = "https://app.12f.dk/v1/storage/buckets/media-{kind}/files/{id}/view?project=sonicsnap"
SECONDS, FADE = 4.5, 0.12
LOUDNESS = -16.0  # LUFS

pillow_heif.register_heif_opener()
static_ffmpeg.add_paths()
FF = shutil.which("ffmpeg")


def download(kind: str, item: str) -> bytes:
    with urllib.request.urlopen(MEDIA.format(kind=kind, id=item), timeout=60) as r:
        return r.read()


def decode(src: Path, start: float) -> bytes:
    """The clip as 44.1 kHz mono s16 samples."""
    return subprocess.run([FF, "-v", "error", "-ss", str(start), "-t", str(SECONDS), "-i", str(src),
                           "-ac", "1", "-ar", "44100", "-f", "s16le", "-"], check=True, capture_output=True).stdout


def loudness(pcm: bytes) -> float:
    log = subprocess.run([FF, "-hide_banner", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", "-",
                          "-af", "ebur128", "-f", "null", "-"], input=pcm, check=True, capture_output=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log.decode())[-1])


def export_sound(animal: dict, tmp: Path) -> int:
    s = animal["sound"]
    src = tmp / "in.mp3"
    src.write_bytes(download("sounds", s["item"]))
    one = decode(src, s["start"])
    pcm = one
    for _ in range(s.get("repeat", 1) - 1):
        pcm += b"\0\0" * int(s["gap"] * 44100) + one
    length = len(pcm) / 2 / 44100
    gain = LOUDNESS - loudness(pcm)
    out = AUDIO / f"{animal['id']}.mp3"
    subprocess.run([FF, "-v", "error", "-y", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", "-",
                    "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:level=false,afade=t=in:d=0.02,afade=t=out:st={length - FADE:.3f}:d={FADE}",
                    "-ar", "32000", "-b:a", "48k", "-map_metadata", "-1", str(out)], input=pcm, check=True)
    return out.stat().st_size


def export_image(name: str) -> None:
    out = IMAGES / f"{name}.webp"
    if out.exists():
        return
    img = Image.open(io.BytesIO(download("images", name))).convert("RGB")
    img.resize((400, 400), Image.LANCZOS).save(out, "WEBP", quality=78, method=6)


def main() -> None:
    animals = json.loads((ROOT / "src/data/animal-sounds.json").read_text())
    only = set(sys.argv[1:])
    AUDIO.mkdir(parents=True, exist_ok=True)
    total = 0
    with tempfile.TemporaryDirectory() as tmp:
        for a in animals:
            if only and a["id"] not in only:
                continue
            size = export_sound(a, Path(tmp))
            export_image(a.get("image", a["id"]))
            total += size
            print(f"  {a['id']}: {size // 1024} KB")
    print(f"total {total // 1024} KB")


if __name__ == "__main__":
    main()
