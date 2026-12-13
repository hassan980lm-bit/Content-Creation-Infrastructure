# قالب 01: فيديو كامل من فكرة لملف جاهز

**الوقت المتوقع:** 30 إلى 60 دقيقة (أغلبها تحميل موديلات أول مرة).
**الأدوات:** Ollama، Kokoro، ComfyUI، rembg، WhisperX، FFmpeg.
**التكلفة:** صفر. مفيش أي API بفلوس.

---

## الخطوة 1: البريف (5 دقايق)

اكتب `brief.md`:

```
الموضوع:
الجمهور:
الطول المطلوب: 60 ثانية
النبرة: بسيطة ومباشرة
اللغة: عربي
عدد المشاهد: 6
```

## الخطوة 2: السكريبت

```bash
ollama run qwen2.5:7b "اكتب سكريبت فيديو 60 ثانية بالعربي عن <الموضوع>،
مقسوم 6 مشاهد، كل مشهد جملتين كحد أقصى، وبأسلوب بسيط."
```

حط الناتج في `script.md`، وبعدين قسّمه: كل سطر جملة واحدة تتحوّل لصوت، وكل مشهد ليه صورة.

## الخطوة 3: التعليق الصوتي

```bash
pip install kokoro soundfile
python tts.py            # الكود في Audio/README.md
```

لو في أكتر من مقطع، دمجهم:

```bash
printf "file '%s'\n" parts/*.wav > parts.txt
ffmpeg -f concat -safe 0 -i parts.txt -c copy voice.wav
```

## الخطوة 4: الصور

- افتح ComfyUI وولّد صورة لكل مشهد (نفس الـ prompt مع اختلاف بسيط).
- أو استخدم `diffusers` لو عايز توليد بالكود.
- احفظهم في `shots/` بأسماء `01.png`, `02.png`, ...

```bash
# لو الصور فيها خلفية مش عايزها
pip install rembg
for f in shots/*.png; do rembg i "$f" "${f%.png}_cut.png"; done
```

## الخطوة 5: المونتاج

```bash
bash workflows/templates/make_video.sh shots/ voice.wav final.mp4 auto 1080x1920
```

`auto` معناها: مدة كل صورة = مدة الصوت ÷ عدد الصور. لو عايز مدة ثابتة اكتب رقم بدلها (مثلاً `4`).

## الخطوة 6: التتر

```bash
pip install faster-whisper
bash workflows/templates/transcribe.sh voice.wav voice.srt small

# حرق التتر على الفيديو
ffmpeg -i final.mp4 -vf "subtitles=voice.srt:force_style='FontName=Arial,FontSize=22,Outline=2'" \
       -c:a copy final_subtitled.mp4
```

## الخطوة 7: التشييك قبل التسليم

- الفيديو بيفتح على الموبايل؟ (1080x1920، yuv420p)
- الصوت والصورة متزامنين من أول ثانية لآخر ثانية؟
- التتر مش خارج الشاشة ولا مغطي وش؟
- المدة النهائية مناسبة للمنصة؟

## لو حصلت مشكلة

| المشكلة | الحل |
|---|---|
| `ffmpeg: command not found` | ثبّت FFmpeg وضيفه للـ PATH |
| الصور بمقاسات مختلفة وبتطلع مشوّشة | السكريبت بيحط أشرطة سودة تلقائيًا، أو وحّد المقاسات قبلها |
| الصوت أطول من الفيديو | استخدم `auto` بدل رقم ثابت |
| التتر متأخر | جرّب موديل أكبر: `small` ← `medium` |
