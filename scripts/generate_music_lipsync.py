#!/usr/bin/env python3
"""Generate a small Falowen lip-sync sidecar locally or in Colab.
Requires ffmpeg, ffprobe and Rhubarb Lip Sync on PATH. No uploads.
Use a time-aligned isolated vocal track when available.
"""
import argparse
import hashlib
import json
import pathlib
import shutil
import subprocess
import tempfile

def run(*args):
    return subprocess.check_output(args, text=True)

def duration(path):
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration",
                     "-of", "default=noprint_wrappers=1:nokey=1", str(path)).strip())

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("recording", nargs="?", type=pathlib.Path, help="Exact published MP3")
    parser.add_argument("--choose", action="store_true", help="Choose the exact recording using a local file picker")
    parser.add_argument("--vocals", type=pathlib.Path, help="Optional isolated vocal stem, same timeline")
    parser.add_argument("--rhubarb", default="rhubarb", help="Path to Rhubarb executable")
    parser.add_argument("--output", type=pathlib.Path)
    args = parser.parse_args()
    if args.choose:
        if args.recording:
            parser.error("Use either a recording path or --choose.")
        try:
            import tkinter as tk
            from tkinter import filedialog
            root = tk.Tk()
            root.withdraw()
            try:
                selected = filedialog.askopenfilename(
                    title="Choose the exact published Falowen recording",
                    filetypes=[("Audio files", "*.mp3 *.wav *.m4a"), ("All files", "*.*")]
                )
            finally:
                root.destroy()
        except Exception as exc:
            parser.error(f"File picker unavailable; specify the recording path instead: {exc}")
        if not selected:
            parser.exit(0, "No recording selected.\n")
        args.recording = pathlib.Path(selected)
    if not args.recording or not args.recording.is_file():
        parser.error("Choose an existing exact published recording.")
    for binary in ("ffmpeg", "ffprobe", args.rhubarb):
        if not shutil.which(binary):
            parser.error(f"Missing local tool: {binary}. Install it and add it to PATH.")
    if args.vocals and not args.vocals.is_file():
        parser.error("The optional aligned vocal stem was not found.")
    output = args.output or args.recording.with_suffix(".lipsync.json")
    source = args.vocals or args.recording
    total = duration(args.recording)
    if not 0 < total <= 7200 or abs(duration(source) - total) > 0.15:
        parser.error("The vocal stem must match the recording duration and timeline.")
    with tempfile.TemporaryDirectory() as tmp:
        wav = pathlib.Path(tmp) / "vocals.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(source), "-vn",
                        "-ac", "1", "-ar", "16000", str(wav)], check=True)
        raw = json.loads(run(args.rhubarb, "-r", "phonetic", "-f", "json", str(wav)))
    cues = raw["mouthCues"]
    if not cues or len(cues) > 50000:
        raise ValueError("Invalid mouth cue count")
    last = 0
    for cue in cues:
        if not (last <= cue["start"] < cue["end"] <= min(7200, total + .15)
                and cue["value"] in "ABCDEFGHX" and len(cue["value"]) == 1):
            raise ValueError("Invalid mouth cue")
        last = cue["end"]
    pack = {"version": 1, "recordingSha256": hashlib.sha256(args.recording.read_bytes()).hexdigest(),
            "mouthCues": cues}
    if output.resolve() == args.recording.resolve() or output.resolve() == source.resolve():
        parser.error("The JSON output cannot replace the recording or vocal stem.")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent, delete=False) as handle:
        temp_output = pathlib.Path(handle.name)
        json.dump(pack, handle, separators=(",", ":"))
    try:
        temp_output.replace(output)
    finally:
        temp_output.unlink(missing_ok=True)
    print(f"{output}: {len(cues)} mouth cues. Review timing against the song.")

if __name__ == "__main__":
    main()
