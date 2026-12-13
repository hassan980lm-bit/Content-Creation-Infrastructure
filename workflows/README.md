# 🧰 Workflows: قوالب تشغيل جاهزة

القوالب دي هي اللي بنستدعيها في أي مشروع جديد، عشان منبدأش من الصفر كل مرة.

| القالب | بيغطي إيه | النوع |
|---|---|---|
| [`01-full-video.md`](01-full-video.md) | فيديو كامل من فكرة لحد ملف MP4 جاهز للنشر | خطوات + أوامر |
| [`02-voice-and-subtitles.md`](02-voice-and-subtitles.md) | تعليق صوتي + تفريغ + تتر متزامن | خطوات + أوامر |
| [`templates/make_video.sh`](templates/make_video.sh) | سكريبت جاهز: صور + صوت = فيديو | سكريبت |
| [`templates/transcribe.sh`](templates/transcribe.sh) | سكريبت جاهز: صوت أو فيديو = SRT | سكريبت |

## طريقة الاستخدام

```bash
git clone https://github.com/hassan980lm-bit/Content-Creation-Infrastructure.git
cd Content-Creation-Infrastructure

# مثال كامل: من مجلد صور وصوت لملف فيديو
bash workflows/templates/make_video.sh my_project/shots my_project/voice.wav my_project/final.mp4 auto 1080x1920

# تفريغ أي صوت أو فيديو
bash workflows/templates/transcribe.sh my_project/voice.wav my_project/voice.srt small
```

## شكل مجلد أي مشروع

```
my_project/
├── brief.md        # المطلوب: الموضوع، الجمهور، الطول، النبرة
├── script.md       # السكريبت مقسوم لمشاهد
├── shots/          # صور المشاهد مرقّمة 01.png, 02.png, ...
├── voice.wav       # التعليق الصوتي
├── voice.srt       # التتر
└── final.mp4       # الناتج
```

القاعدة: المستودع فيه الأدوات والقوالب بس. ملفات المشاريع نفسها بتتخزن بره المستودع.

## قبل أي تشغيل

- اتأكد إن FFmpeg متثبت: `ffmpeg -version`
- الملفات اللي فيها مسافات: حطها بين علامتي تنصيص.
- السكريبتات مش بتحذف أي حاجة، ولا بتكتب بره المجلد اللي إنت محددها.
