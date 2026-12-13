#!/usr/bin/env bash
# transcribe.sh
# يفرّغ صوت أو فيديو لنص + ملف SRT، باستخدام faster-whisper (MIT، مجاني بالكامل، من غير أي مفتاح).
#
# الاستخدام:
#   bash transcribe.sh <ملف_الصوت_أو_الفيديو> [ملف_srt] [الموديل]
# مثال:
#   bash transcribe.sh voice.wav voice.srt small
#   bash transcribe.sh interview.mp4

set -euo pipefail

[ $# -ge 1 ] || { echo "الاستخدام: transcribe.sh <ملف_الصوت_أو_الفيديو> [ملف_srt] [الموديل]"; exit 1; }

IN="$1"
OUT="${2:-${1%.*}.srt}"
MODEL="${3:-small}"

[ -f "$IN" ] || { echo "خطأ: الملف مش موجود: $IN"; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "خطأ: python3 مش متثبت"; exit 1; }

python3 - "$IN" "$OUT" "$MODEL" <<'PY'
import sys

try:
    from faster_whisper import WhisperModel
except ImportError:
    sys.exit("محتاج تثبيت: pip install faster-whisper")

src, out, model_size = sys.argv[1], sys.argv[2], sys.argv[3]

model = WhisperModel(model_size, device="auto", compute_type="int8")
segments, info = model.transcribe(src, beam_size=5, vad_filter=True)


def stamp(seconds: float) -> str:
    hours = int(seconds // 3600)
    minutes = int(seconds % 3600 // 60)
    secs = int(seconds % 60)
    millis = int((seconds - int(seconds)) * 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"


lines = []
count = 0
for seg in segments:
    count += 1
    lines.append(str(count))
    lines.append(f"{stamp(seg.start)} --> {stamp(seg.end)}")
    lines.append(seg.text.strip())
    lines.append("")

with open(out, "w", encoding="utf-8") as fh:
    fh.write("\n".join(lines))

print(f"تم: {out} ({count} مقطع) | اللغة المكتشفة: {info.language}")
PY
