"""Check one or more local exports with ffprobe and FFmpeg. No fixtures uploaded."""

import argparse
import json
import subprocess
from fractions import Fraction
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("files", nargs="+", type=Path)
parser.add_argument("--frames", type=int, required=True, help="Expected number displayed by Export")
parser.add_argument(
    "--rate", type=Fraction, choices=[Fraction(50), Fraction(60), Fraction(60000, 1001)]
)
parser.add_argument(
    "--alpha", action="store_true", help="Expect both transparent and opaque pixels"
)
args = parser.parse_args()
for file in args.files:
    filename = str(file.resolve(strict=True))
    meta = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-count_frames", "-show_streams", "-of", "json", filename]
        )
    )
    (stream,) = meta["streams"]
    assert stream["codec_type"] == "video" and int(stream["nb_read_frames"]) == args.frames, file
    wh = stream["width"], stream["height"]
    assert wh in [(768, 576), (640, 480)], wh
    if args.rate:
        assert abs(Fraction(stream["avg_frame_rate"]) - args.rate) < 0.01, stream["avg_frame_rate"]
        assert wh == ((768, 576) if args.rate == 50 else (640, 480)), wh
    run = ["ffmpeg", "-v", "error", "-xerror", "-i", filename]
    if args.alpha:
        cmd = run + ["-vf", "alphaextract", "-pix_fmt", "gray", "-f", "rawvideo", "-"]
        low, high = 255, 0
        with subprocess.Popen(cmd, stdout=subprocess.PIPE) as p:
            while chunk := p.stdout.read(1024 * 1024):
                low, high = min(low, min(chunk)), max(high, max(chunk))
            assert p.wait() == 0
        assert low == 0 and high == 255, (low, high)
    else:
        subprocess.run(run + ["-f", "null", "-"], check=True)
    print(file.name, stream["codec_name"], wh, stream["pix_fmt"], args.frames, "frames OK")
