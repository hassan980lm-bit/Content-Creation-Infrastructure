#!/usr/bin/env bash
# make_video.sh
# يحوّل مجلد صور + ملف صوت لفيديو MP4 جاهز للنشر.
# كل الأدوات المستخدمة: FFmpeg فقط (مجاني ومفتوح المصدر).
#
# الاستخدام:
#   bash make_video.sh <مجلد_الصور> <ملف_الصوت> <ملف_الإخراج> [ثواني_لكل_صورة|auto] [المقاس]
# مثال:
#   bash make_video.sh shots/ voice.wav out.mp4 auto 1920x1080
#   bash make_video.sh shots/ voice.wav reel.mp4 4 1080x1920

set -euo pipefail

usage() {
  echo "الاستخدام: make_video.sh <مجلد_الصور> <ملف_الصوت> <ملف_الإخراج> [ثواني_لكل_صورة|auto] [المقاس]"
  exit 1
}

[ $# -ge 3 ] || usage

IMAGES_DIR="$1"
AUDIO="$2"
OUT="$3"
SECS="${4:-4}"
SIZE="${5:-1920x1080}"

[ -d "$IMAGES_DIR" ] || { echo "خطأ: مجلد الصور مش موجود: $IMAGES_DIR"; exit 1; }
[ -f "$AUDIO" ]      || { echo "خطأ: ملف الصوت مش موجود: $AUDIO"; exit 1; }
command -v ffmpeg  >/dev/null 2>&1 || { echo "خطأ: FFmpeg مش متثبت"; exit 1; }
command -v ffprobe >/dev/null 2>&1 || { echo "خطأ: ffprobe مش متثبت"; exit 1; }

# مسارات مطلقة: الـ concat demuxer بيقرأ المسارات نسبة لمكان ملف القائمة
IMAGES_DIR=$(cd "$IMAGES_DIR" && pwd)
AUDIO="$(cd "$(dirname "$AUDIO")" && pwd)/$(basename "$AUDIO")"

W="${SIZE%x*}"
H="${SIZE#*x}"

# ترتيب الصور أبجديًا (01.png, 02.png, ...)
mapfile -t IMAGES < <(find "$IMAGES_DIR" -maxdepth 1 -type f \
  \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.webp' \) | sort)

COUNT=${#IMAGES[@]}
[ "$COUNT" -gt 0 ] || { echo "خطأ: مفيش صور في المجلد: $IMAGES_DIR"; exit 1; }

# لو المطلوب auto: نوزّع مدة الصوت على عدد الصور
if [ "$SECS" = "auto" ]; then
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$AUDIO")
  SECS=$(awk -v d="$DUR" -v n="$COUNT" 'BEGIN { v = d / n; if (v < 1) v = 1; printf "%.3f", v }')
fi

WORK="$(mktemp -d)"
cleanup() { rm -f "$WORK/list.txt"; rmdir "$WORK" 2>/dev/null || true; }
trap cleanup EXIT

: > "$WORK/list.txt"
for img in "${IMAGES[@]}"; do
  esc=$(printf '%s' "$img" | sed "s/'/'\\\\''/g")
  printf "file '%s'\nduration %s\n" "$esc" "$SECS" >> "$WORK/list.txt"
done
# آخر صورة بتتكرر مرة أخيرة عشان الـ concat demuxer
esc=$(printf '%s' "${IMAGES[$((COUNT-1))]}" | sed "s/'/'\\\\''/g")
printf "file '%s'\n" "$esc" >> "$WORK/list.txt"

echo "المشاهد: $COUNT صورة | كل صورة: $SECS ثانية | المقاس: ${W}x${H}"

ffmpeg -y -hide_banner -loglevel warning \
  -f concat -safe 0 -i "$WORK/list.txt" \
  -i "$AUDIO" \
  -vf "scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=black,fps=30,format=yuv420p" \
  -c:v libx264 -preset veryfast -crf 20 \
  -c:a aac -b:a 192k \
  -movflags +faststart -shortest \
  "$OUT"

ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 "$OUT"
echo "تم: $OUT"
