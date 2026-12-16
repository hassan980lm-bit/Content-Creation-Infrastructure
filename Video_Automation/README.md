# 🎞️ Video_Automation: المونتاج والترجمة والإنتاج

المرحلة الرابعة والخامسة: الصور + الصوت بيبقوا فيديو، والتتر بيتحط عليه.

**البيئة اللي اتثبتت واتجربت فعليًا** (الإصدارات، الرخص، الأوامر اللي اشتغلت، وأرقام الأداء المقاسة): [`production-environment.md`](production-environment.md).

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
| **OpenMontage** | AGPL-3.0 | خط إنتاج فيديو كامل بالوكيل: ١٣ خط إنتاج (pipeline_defs) و١٠٠+ أداة، بيحوّل مساعد برمجي (Claude Code / Cursor / Codex) لاستوديو فيديو. الجزء الأساسي بيشتغل من غير أي مفتاح: Piper للتعليق الصوتي، وأرشيف عام للفوتر، وffmpeg للمونتاج. | https://github.com/OpenMontageInc/OpenMontage |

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

## تشغيل OpenMontage (من غير أي مفتاح)

بنستخدمها لما نحتاج خط إنتاج كامل: سكريبت، تعليق صوتي، فوتر، مونتاج، وتتر، كله بأمر واحد للمساعد.

الوصفة الكاملة اللي مشينا عليها خطوة بخطوة (تجهيز، صوت، فوتر، موسيقى، تتر، مكس، تركيب، وتعامُل مع فشل الذاكرة في آخر مرحلة): [`openmontage-recipe.md`](openmontage-recipe.md).

```bash
git clone --depth 1 https://github.com/OpenMontageInc/OpenMontage && cd OpenMontage
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pip install piper-tts
python -m piper.download_voices --download-dir ~/.piper/models ar_JO-kareem-medium
```

الأوامر اللي شغّلناها فعليًا (المساعد هو اللي بيدير الأدوات، مش CLI جاهز):

```bash
# كتالوج الأدوات المتاحة والمتاحة-بمفتاح
python -c "from tools.tool_registry import registry; import json; registry.discover(); print(json.dumps(registry.provider_menu_summary(), indent=2))"

# تنفيذ أداة (المساعد بيكتب السكربت اللي بيعمل ده)
python -c "from tools.tool_registry import registry; registry.discover(); print(registry.get('piper_tts').execute({'text':'...','model':'~/.piper/models/ar_JO-kareem-medium.onnx','output_path':'s1.wav'}))"
```

الأدوات اللي اشتغلت عندنا من غير مفتاح:

- `piper_tts`: تعليق صوتي عربي أوفلاين (صوت `ar_JO-kareem-medium`).
- `direct_clip_search`: تنزيل فوتر من Archive.org وWikimedia Commons وLibrary of Congress وNASA.
- `pixabay_music`: موسيقى خلفية (رخصة Pixabay، مفيش attribution).
- `audio_mixer`: دمج التعليق مع الموسيقى مع ducking وتطبيع الصوت على -14 LUFS.
- `video_compose`: تقطيع وتركيب المقاطع وحرق التتر بـ ffmpeg.
- `subtitle_gen`: تتر من توقيتات الكلمات.

اللي **مش** بيشتغل من غير مفتاح أو تثبيت زيادة:

- `corpus_builder` و`clip_retrieval`: محتاجين موديل CLIP محلي (torch + embeddings).
- كل توليد الصور والفيديو (Fal / Atlas / Kling / Veo / Sora وغيرها): مفاتيح مدفوعة.
- Remotion: محتاج `npm install` في `remotion-composer` (مئات الميجا) قبل ما يشتغل.

ملاحظات مهمة قبل التشغيل:

- الترخيص **AGPL-3.0**، مش MIT. لو بنقدّم خدمة مبنية عليه على سيرفر، الـAGPL بيلزمنا نفتح الكود. الاستخدام الداخلي عادي.
- الريبو كبير (حوالي ١٦٥ ميجا بعد clone) وفيه ١٣ خط إنتاج و٧٠٠+ ملف مهارات.
- الـREADME بيقول "ببلاش" وده صح للأدوات الأساسية بس؛ أي حاجة توليدية محتاجة مفتاح بفلوس.
- `make setup` بيثبّت Remotion كمان، وده بياخد وقت. للتشغيل المجاني بس: `pip install -r requirements.txt` و`pip install piper-tts` كفاية.
- كل خط إنتاج بيمشي بـ stages وcheckpoints؛ المساعد هو اللي بينفّذها. مفيش أمر CLI واحد بيطلّع فيديو لوحده.
- على جهاز صغير الرام، آخر مرحلة تركيب (compose) ممكن تتقتل لعدم كفاية الذاكرة؛ ساعتها نعمل التركيب النهائي بـ ffmpeg مباشرة بدل `video_compose`.
- أول فيديو حقيقي عندنا: ٣٤ ثانية، ١٠٨٠×١٩٢٠، تعليق عربي من Piper، تتر محروق، موسيقى، من فوتر Archive.org وWikimedia.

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

