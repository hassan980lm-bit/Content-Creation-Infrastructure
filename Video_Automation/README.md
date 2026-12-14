# 🎞️ Video_Automation: المونتاج والترجمة والإنتاج

المرحلة الرابعة والخامسة: الصور + الصوت بيبقوا فيديو، والتتر بيتحط عليه.

## الأدوات

| الأداة | الرخصة | بتعمل إيه | اللينك |
|---|---|---|---|
| **FFmpeg** | LGPL-2.1+ / GPL-2.0+ | العمود الفقري. بيقص، بيضيف صوت، بيحرق التتر، بيحوّل أي صيغة، وبيشتغل من سطر أوامر واحد. | https://github.com/FFmpeg/FFmpeg |
| **MoviePy** | MIT | مونتاج بالكود: تتابع مقاطع، حركة، نص، دمج صوت. أنسب حاجة لما المنطق يبقى معقّد. | https://github.com/Zulko/moviepy |
| **PySceneDetect** | BSD-3-Clause | بيكتشف بدايات ونهايات المشاهد في فيديو موجود، عشان تقطعه تلقائيًا. | https://github.com/Breakthrough/PySceneDetect |
| **auto-editor** | Unlicense | بيقص الأجزاء الساكنة والوقفات من التسجيل تلقائيًا، وبيختصر مدة الفيديو. | https://github.com/WyattBlue/auto-editor |
| **WhisperX** | BSD-2-Clause | توقيت كل كلمة، وده اللي بيخلّي التتر متزامن بدقة. | https://github.com/m-bain/whisperX |
| **stable-ts** | MIT | بيحسّن توقيت Whisper ويطلّع SRT نضيف. ⚠️ متوقف عن التطوير (archived) لكنه لسه شغال. | https://github.com/jianfch/stable-ts |
| **REA Video** | Apache-2.0 | بتحلّل أي فيديو مشهد بمشهد: هل المشهد مصوّر ولا AI ولا كود، وتفصل الصوت لصوت وموسيقى ومؤثرات، وتطلّع تقرير وخطة إعادة تنفيذ بصيغة VIDEO.md. | https://github.com/JuneYaooo/rea-video |

## إزاي بنستخدمهم مع بعض

1. **WhisperX** يطلّع `voice.srt` من التعليق الصوتي (توقيت لكل كلمة).
2. **FFmpeg** يركّب الصور على الصوت بمدة متساوية أو حسب التوقيت.
3. **FFmpeg** يحرق التتر أو يضيفه كمسار منفصل.
4. **MoviePy** لو محتاجين حركة أو انتقالات أو نص متحرك.
5. **PySceneDetect / auto-editor** لما الفيديو الأصلي يكون تسجيل طويل محتاج تقطيع.

## تحليل فيديو مرجعي قبل التقليد (REA Video)

بنستخدمها لما نلاقي فيديو ناجح ونحتاج نعرف هو اتعمل إزاي قبل ما نبني نسخة منه.
بتفصل الصوت لصوت وموسيقى ومؤثرات، وبتحدد كل مشهد هل هو مصوّر ولا AI ولا كود،
وبتطلع تقرير + خطة إعادة تنفيذ بصيغة VIDEO.md المفتوحة.

```bash
git clone https://github.com/JuneYaooo/rea-video && cd rea-video
pip install -e ".[ocr]"
rea-video --help

# تحليل كامل، أوفلاين، مجاني، من غير أي مفتاح
rea-video decompose ref.mp4 -o out/ref --lang en
# بعدها افتح out/ref/report.html في المتصفح
```

ملاحظات مهمة قبل التشغيل:

- وضع الأدوات بس (tools-only) بيشتغل أوفلاين ومجاني 100%، من غير أي مفتاح.
- موديل الرؤية (Gemini أو Doubao) اختياري تمامًا، وبيستخدم مفتاح خاص بيك، وبيحسّن الحكم على الفيديوهات المعاد ضغطها. من غيره، لو المساعد بيشوف الصور، بيراجع المشاهد المشكوك فيها بنفسه.
- أول تشغيل بينزّل موديلات فصل الصوت في `~/.cache/rea-video/models`: حوالي 67 ميجا للغناء والموسيقى، وحوالي 149 ميجا للمؤثرات.
- التقرير بيتكتب بالصيني أو الإنجليزي بس، مفيش عربي. استخدم `--lang en` للإنجليزي.
- 30 ثانية فيديو بتاخد حوالي دقيقة من غير موديل رؤية.
- محتاجة رام معقولة: في تجربة على جهاز بـ 2 جيجا رام، العملية اتقتلت أثناء فصل الصوت. الأفضل 4 جيجا أو أكتر.
- الناتج: `report.html` و`breakdown.json` و`VIDEO.md`، وكمان `stems/` فيه الصوت مفصول: vocals و music و effects.

## أوامر جاهزة

```bash
# تركيب صور على صوت (نفس اللي في القالب)
bash ../workflows/templates/make_video.sh shots/ voice.wav out.mp4 4

# حرق التتر على الفيديو
ffmpeg -i out.mp4 -vf "subtitles=voice.srt:force_style='FontName=Arial,FontSize=22'" \
       -c:a copy out_subtitled.mp4

# إضافة التتر كمسار قابل للإطفاء
ffmpeg -i out.mp4 -i voice.srt -c copy -c:s mov_text out_softsub.mp4

# اكتشاف المشاهد
pip install scenedetect[opencv]
scenedetect -i input.mp4 detect-adaptive list-scenes

# قص الوقفات تلقائيًا
pip install auto-editor
auto-editor input.mp4 --output trimmed.mp4
```

## قاعدة الجودة

- الفيديو دايمًا `1920x1080` أو `1080x1920` (ريلز/شورتس)، و`-pix_fmt yuv420p` عشان يفتح على أي مشغل.
- الصوت `AAC 192k` و`-movflags +faststart` عشان يشتغل على الويب فورًا.
- متعملش export أكتر من مرة لنفس المشروع: اعمل preview سريع بجودة أقل، والنسخة النهائية مرة واحدة.
