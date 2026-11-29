#!/usr/bin/env python3
"""Generate a small Falowen lip-sync sidecar locally or in Colab.
Requires ffmpeg, ffprobe and Rhubarb Lip Sync on PATH. No uploads.
Use a time-aligned isolated vocal track when available.
"""
import argparse
import hashlib
import json
import pathlib
import subprocess
import tempfile

def run(*args):
    return subprocess.check_output(args, text=True)

def duration(path):
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration",
                     "-of", "default=noprint_wrappers=1:nokey=1", str(path)).strip())

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("recording", type=pathlib.Path, help="Exact published MP3")
    parser.add_argument("--vocals", type=pathlib.Path, help="Optional isolated vocal stem, same timeline")
    parser.add_argument("--rhubarb", default="rhubarb", help="Path to Rhubarb executable")
    parser.add_argument("--output", type=pathlib.Path)
    args = parser.parse_args()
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
    output.write_text(json.dumps(pack, separators=(",", ":")), encoding="utf-8")
    print(f"{output}: {len(cues)} mouth cues. Review timing against the song.")

if __name__ == "__main__":
    main()
