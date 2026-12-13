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

## إزاي بنستخدمهم مع بعض

1. **WhisperX** يطلّع `voice.srt` من التعليق الصوتي (توقيت لكل كلمة).
2. **FFmpeg** يركّب الصور على الصوت بمدة متساوية أو حسب التوقيت.
3. **FFmpeg** يحرق التتر أو يضيفه كمسار منفصل.
4. **MoviePy** لو محتاجين حركة أو انتقالات أو نص متحرك.
5. **PySceneDetect / auto-editor** لما الفيديو الأصلي يكون تسجيل طويل محتاج تقطيع.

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
