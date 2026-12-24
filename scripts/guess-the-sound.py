#!/usr/bin/env python3
"""Make the vertical "guess the sound" videos for Pinterest, TikTok and YouTube Shorts (#88).

Each round is one 5 s app sound: 3 s of question mark and countdown, then 2 s of
picture and name. An end card with the app icon closes the video.

    uvx --with pillow --with pillow-heif --with fonttools --with brotli --with numpy \
        --from static-ffmpeg python scripts/guess-the-sound.py --out <dir> [--only 01] [--force]

Media: read-only GETs of the app's own public files (Appwrite buckets media-sounds and
media-images). A sound is used only if the licence ledger (`sound-sources.json` in the app
repo) lists it as CC0 or public domain AND the live file has the MD5 in the ledger, so a
sound that was replaced later stops the run. Existing output files are not overwritten
without --force. Needs `npm ci` first (the Nunito font comes from @fontsource/nunito).
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

import numpy as np
import pillow_heif
import static_ffmpeg.run
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

pillow_heif.register_heif_opener()

REPO = Path(__file__).resolve().parent.parent
LEDGER = "/workspace/SonicSnap/.claude/skills/sonicsnap-new-items/sound-sources.json"
API = "https://app.12f.dk/v1"
FREE = {"CC0 1.0", "Public domain"}

W, H, FPS, RATE = 1080, 1920, 30, 48000
ASK, SHOW, END = 3.0, 2.0, 3.4          # seconds per round, and the end card
LUFS, PEAK = -14, -1.5
# TikTok, Shorts and Pinterest cover the top, the bottom and the right edge.
# All text and pictures stay inside this box.
SAFE = (150, 250, 930, 1450)
CX = (SAFE[0] + SAFE[2]) // 2
CARD = (SAFE[0], 480, SAFE[2], 1260)

CREAM, INK = "#FBF3E0", "#12141A"
TEAL, TEAL_DARK, ORANGE, SUN, BLUSH = "#1F8983", "#125C58", "#F26B21", "#FFC21A", "#F5B396"

TEXT = {
    "en": {"title": "Guess the sound", "end": ["Animal sounds and", "first words, ages 1–2"],
           "facts": "Ad-free · iPhone and iPad"},
    "da": {"title": "Gæt lyden", "end": ["Dyrelyde og første ord", "til børn på 1–2 år"],
           "facts": "Uden reklamer · iPhone og iPad"},
}
# sub = the line for the parent under the title
VIDEOS = [
    {"file": "01-farm-en", "lang": "en", "bg": TEAL_DARK, "fg": CREAM,
     "sub": "Play it with your toddler", "items": ["duck", "goat", "lamb", "piglet"]},
    {"file": "02-birds-en", "lang": "en", "bg": SUN, "fg": INK,
     "sub": "Parents: how many can you name?", "items": ["pigeon", "robin", "swan", "nightingale"]},
    {"file": "03-tricky-en", "lang": "en", "bg": BLUSH, "fg": INK,
     "sub": "The tricky one, for parents", "items": ["cricket", "whale", "cicada"]},
    {"file": "04-bondegaard-da", "lang": "da", "bg": SUN, "fg": INK,
     "sub": "Leg med dit barn", "items": ["goat", "duck", "piglet", "lamb"]},
    {"file": "05-natur-da", "lang": "da", "bg": TEAL_DARK, "fg": CREAM,
     "sub": "Til forældre: hvor mange kan du?", "items": ["pigeon", "cricket", "swan", "robin"]},
]


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"X-Appwrite-Project": "sonicsnap"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def load_item(item: str, ledger: dict, work: Path) -> dict:
    src = ledger.get(item)
    if not src or src["license"] not in FREE:
        sys.exit(f"{item}: no CC0 or public domain sound in the ledger")
    sound = get(f"{API}/storage/buckets/media-sounds/files/{item}/view?project=sonicsnap")
    if hashlib.md5(sound).hexdigest() != src["md5"]:
        sys.exit(f"{item}: the live sound is not the one in the ledger, check its licence first")
    mp3 = work / f"{item}.mp3"
    mp3.write_bytes(sound)
    image = get(f"{API}/storage/buckets/media-images/files/{item}/view?project=sonicsnap")
    row = json.loads(get(f"{API}/tablesdb/content/tables/items/rows/{item}"))
    return {"mp3": mp3, "titles": json.loads(row["title_i18n"]),
            "image": Image.open(io.BytesIO(image)).convert("RGB")}


def nunito(work: Path) -> Path:
    ttf = work / "nunito-800.ttf"
    if not ttf.exists():
        font = TTFont(REPO / "node_modules/@fontsource/nunito/files/nunito-latin-800-normal.woff2")
        font.flavor = None
        font.save(ttf)
    return ttf


def rounded(img: Image.Image, size: int, radius: int) -> Image.Image:
    img = img.resize((size, size), Image.LANCZOS).convert("RGBA")
    mask = Image.new("L", (size * 2, size * 2))
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size * 2 - 1, size * 2 - 1), radius * 2, fill=255)
    img.putalpha(mask.resize((size, size), Image.LANCZOS))
    return img


class Painter:
    def __init__(self, video: dict, items: dict, ttf: Path):
        self.v, self.items, self.ttf = video, items, str(ttf)
        self.t = TEXT[video["lang"]]
        size = CARD[2] - CARD[0]
        self.cards = {i: rounded(items[i]["image"], size, 72) for i in video["items"]}
        self.icon = rounded(Image.open(REPO / "public/img/icon.png").convert("RGB"), 380, 84)
        self.blank = rounded(Image.new("RGB", (8, 8), CREAM), size, 72)

    def text(self, d: ImageDraw.ImageDraw, y: int, s: str, size: int, fill: str) -> None:
        """Centred on CX, baseline-middle at y, made smaller until it fits the safe box."""
        while True:
            font = ImageFont.truetype(self.ttf, size)
            if d.textlength(s, font=font) <= SAFE[2] - SAFE[0]:
                break
            size -= 2
        d.text((CX, y), s, font=font, fill=fill, anchor="mm")

    def base(self, index: int) -> Image.Image:
        im = Image.new("RGB", (W, H), self.v["bg"])
        d = ImageDraw.Draw(im)
        self.text(d, 305, self.t["title"], 104, self.v["fg"])
        self.text(d, 400, self.v["sub"], 50, self.v["fg"])
        n = len(self.v["items"])
        for k in range(n):                       # progress dots
            x, y = CX + int((k - (n - 1) / 2) * 52), 1425
            box = (x - 13, y - 13, x + 13, y + 13)
            d.ellipse(box, outline=self.v["fg"], width=4, fill=self.v["fg"] if k <= index else None)
        return im

    def ask(self, index: int, t: float, level: np.ndarray) -> Image.Image:
        im = self.base(index)
        im.paste(self.blank, CARD[:2], self.blank)
        # ring that runs out, drawn at double size for smooth edges
        r = 230
        ring = Image.new("RGBA", (r * 4, r * 4))
        rd = ImageDraw.Draw(ring)
        rd.ellipse((8, 8, r * 4 - 8, r * 4 - 8), outline="#E9DDC2", width=44)
        rd.arc((8, 8, r * 4 - 8, r * 4 - 8), -90, -90 + 360 * (1 - t / ASK), fill=ORANGE, width=44)
        ring = ring.resize((r * 2, r * 2), Image.LANCZOS)
        im.paste(ring, (CX - r, 790 - r), ring)
        d = ImageDraw.Draw(im)
        self.text(d, 790, "?", 330, TEAL_DARK)
        for k, v in enumerate(level):            # the sound itself, as moving bars
            x, h = CX + int((k - (len(level) - 1) / 2) * 44), 10 + int(v * 62)
            d.rounded_rectangle((x - 12, 1145 - h, x + 12, 1145 + h), 12, fill=TEAL)
        self.text(d, 1335, str(int(np.ceil(ASK - t)) or 1), 120, self.v["fg"])
        return im

    def show(self, index: int, t: float) -> Image.Image:
        item = self.v["items"][index]
        im = self.base(index)
        k = 1 - (1 - min(t / 0.25, 1)) ** 3      # quick ease-out pop
        card = self.cards[item]
        size = int(card.width * (0.9 + 0.1 * k))
        if size != card.width:
            card = card.resize((size, size), Image.BICUBIC)
        im.paste(card, (CX - size // 2, (CARD[1] + CARD[3] - size) // 2), card)
        self.text(ImageDraw.Draw(im), 1335, self.items[item]["titles"][self.v["lang"]], 120, self.v["fg"])
        return im

    def end(self) -> Image.Image:
        im = Image.new("RGB", (W, H), CREAM)
        im.paste(self.icon, (CX - 190, 400), self.icon)
        d = ImageDraw.Draw(im)
        self.text(d, 880, "SonicSnap", 140, INK)
        for k, line in enumerate(self.t["end"]):
            self.text(d, 1000 + k * 68, line, 56, INK)
        d.rounded_rectangle((SAFE[0], 1155, SAFE[2], 1285), 65, fill=TEAL_DARK)
        self.text(d, 1218, "sonicsnap.12f.dk", 74, CREAM)
        self.text(d, 1355, self.t["facts"], 46, INK)
        return im


def decode(ffmpeg: str, mp3: Path) -> np.ndarray:
    raw = subprocess.run([ffmpeg, "-v", "error", "-i", mp3, "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"],
                         check=True, capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    n = int((ASK + SHOW) * RATE)
    a = np.pad(a[:n], ((0, max(0, n - len(a))), (0, 0)))
    fade_in, fade_out = int(.01 * RATE), int(.2 * RATE)
    a[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
    a[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]
    return a


def levels(a: np.ndarray, bars: int = 11) -> np.ndarray:
    """Loudness per video frame and bar (the last `bars` frames), 0..1."""
    step = RATE // FPS
    rms = np.sqrt((a[:len(a) // step * step].reshape(-1, step * 2) ** 2).mean(1))
    rms = np.sqrt(rms / (rms.max() or 1))
    padded = np.concatenate([np.zeros(bars - 1), rms])
    return np.lib.stride_tricks.sliding_window_view(padded, bars)


def render(video: dict, items: dict, out: Path, ffmpeg: str, work: Path) -> None:
    p = Painter(video, items, nunito(work))
    clips = [decode(ffmpeg, items[i]["mp3"]) for i in video["items"]]
    audio = np.concatenate(clips + [np.zeros((int(END * RATE), 2), np.float32)])
    wav = work / f"{video['file']}.f32"
    wav.write_bytes(audio.astype(np.float32).tobytes())
    pcm = ["-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", str(wav)]
    norm = f"loudnorm=I={LUFS}:TP={PEAK}:LRA=11"
    log = subprocess.run([ffmpeg, "-hide_banner", *pcm, "-af", norm + ":print_format=json", "-f", "null", "-"],
                         check=True, capture_output=True, text=True).stderr
    m = json.loads(re.findall(r"\{[^{}]+\}", log)[-1])
    norm += (f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
             f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    enc = subprocess.Popen(
        [ffmpeg, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
         "-i", "-", *pcm, "-af", norm,
         "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
         "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
         "-c:v", "libx264", "-profile:v", "high", "-crf", "18", "-preset", "medium",
         "-c:a", "aac", "-b:a", "192k", "-ar", str(RATE), "-movflags", "+faststart", "-shortest", str(out)],
        stdin=subprocess.PIPE)
    for index, clip in enumerate(clips):
        lv = levels(clip)
        for f in range(int(ASK * FPS)):
            enc.stdin.write(p.ask(index, f / FPS, lv[f]).tobytes())
        for f in range(int(SHOW * FPS)):
            enc.stdin.write(p.show(index, f / FPS).tobytes())
    end = p.end().tobytes()
    for _ in range(int(END * FPS)):
        enc.stdin.write(end)
    enc.stdin.close()
    if enc.wait():
        sys.exit(f"ffmpeg failed on {out}")
    print(out)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--only", help="start of a file name, e.g. 01")
    ap.add_argument("--ledger", type=Path, default=Path(LEDGER))
    ap.add_argument("--force", action="store_true", help="overwrite existing videos")
    a = ap.parse_args()
    todo = [v for v in VIDEOS if v["file"].startswith(a.only or "")]
    a.out.mkdir(parents=True, exist_ok=True)
    for v in todo:
        if (a.out / f"{v['file']}.mp4").exists() and not a.force:
            sys.exit(f"{v['file']}.mp4 exists, use --force to replace it")
    ffmpeg, _ = static_ffmpeg.run.get_or_fetch_platform_executables_else_raise()
    ledger = json.loads(a.ledger.read_text())
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        items = {i: load_item(i, ledger, work) for i in {i for v in todo for i in v["items"]}}
        for v in todo:
            render(v, items, a.out / f"{v['file']}.mp4", ffmpeg, work)


if __name__ == "__main__":
    main()
