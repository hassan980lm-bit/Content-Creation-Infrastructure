# بيئة إنتاج الفيديو: اللي اتثبت واتجرب فعليًا

آخر تحديث: ١٦ ديسمبر ٢٠٢٦. كل سطر هنا اتجرب على الجهاز ده بنفسي، والأرقام مقاسة مش تقديرية.
الملف ده هو المرجع: لو حد (أنا أو أي مساعد بعد كده) احتاج يبني نفس البيئة، يمشي على الأوامر دي بالحرف.

## ١. الجهاز والقيود

| الحاجة | القيمة |
|---|---|
| النظام | Ubuntu 22.04.5 LTS، glibc 2.35 |
| المعالج | vCPU واحد (AMD EPYC 9655) |
| الرام | 2 جيجا، من غير swap |
| كارت الشاشة | **مفيش** (لا CUDA ولا MPS) |
| الهارد | 496 جيجا فاضي |
| Python | 3.10.12 |
| Node | 22.24.0 / npm 10.9.9 |
| FFmpeg | 8.1.3 (فيه libass + libfreetype + libharfbuzz + libfribidi) |
| الخطوط العربية | Noto Sans Arabic / Noto Kufi Arabic / Noto Naskh Arabic موجودة |

الخلاصة العملية: كل حاجة **CPU** بتشتغل، وأي أداة محتاجة CUDA أو أكتر من ٢ جيجا رام مش هتشتغل هنا.
الحد الأقصى الفعلي للرام هو اللي بيحدد: موديل Whisper `small` أقصى حاجة ممكنة، و`medium` بيموت.

## ٢. البيئات الافتراضية

كل أداة في بيئة لوحدها عشان إصدارات torch وnumpy تتصادم بينها. الأوامر:

```bash
python3 -m venv ~/venvs/light      # أدوات خفيفة: edge-tts, moviepy, rembg, auto-editor
python3 -m venv ~/venvs/whisperx   # WhisperX + pyannote (تورش CPU)
python3 -m venv ~/venvs/audioai    # DeepFilterNet + Demucs (تورش CPU)
python3 -m venv ~/venvs/esrgan     # Real-ESRGAN + GFPGAN (تورش CPU)
```

قاعدة التورش على CPU: دايماً من فهرس CPU الرسمي، مش من PyPI العادي:

```bash
pip install torch==2.8.0 torchaudio==2.8.0 --index-url https://download.pytorch.org/whl/cpu
```

## ٣. الحالة النهائية لكل أداة

| الأداة | النسخة | الرخصة | محتاجة GPU؟ | النتيجة هنا |
|---|---|---|---|---|
| edge-tts | 7.4.2 | LGPL-3.0 (ملف srt.py لوحده MIT) | لا، محتاجة إنترنت بس | **شغالة** |
| WhisperX | 3.8.6 | BSD-2-Clause | لا (بطيء بس) | **شغالة** بتوقيت كلمة بكلمة |
| faster-whisper | 1.2.1 | MIT | لا | شغالة (هي محرك WhisperX) |
| ffmpeg-normalize | 1.46.5 | MIT | لا | **شغالة** |
| DeepFilterNet | 0.5.6 | MIT أو Apache-2.0 (مزدوجة) | لا، أسرع من الوقت الحقيقي ٣٣ مرة | **شغالة** |
| Demucs | 4.1.0 | MIT | لا | **شغالة** (أبطأ من الوقت الحقيقي مرتين) |
| rembg | 2.0.69 | MIT | لا | **شغالة** |
| Real-ESRGAN | 0.3.0 | BSD-3-Clause | لا (بطيء بس) | **شغالة** |
| GFPGAN | 1.3.8 | رخصة تنسنت (زي Apache-2.0 بشرط زيادة) | لا | اتثبتت، مااتجربتش على وش |
| MoviePy | 2.2.1 | MIT | لا | **شغالة** |
| yt-dlp | 2026.10.21 | Unlicense | لا | شغالة على الروابط المباشرة، يوتيوب محجوب من IP السيرفر |
| auto-editor | 29.3.1 | Unlicense | لا | **مابتشتغلش** (محتاجة glibc 2.38) |
| pyannote.audio | 4.0.7 | MIT (الكود) | لا | الموديلات مقفولة، محتاجة توكن Hugging Face |
| Motion Canvas | core + 2d | MIT | لا للكود، محتاجة Chromium للرندر | الحزم اتثبتت (76 ميجا)، الرندر ماتجربش |
| Wav2Lip | — | مفيش رخصة معلنة | أيوه | مش هنا |
| RIFE | — | MIT | أيوه | مش هنا |
| Inochi2D | — | BSD-2-Clause | أيوه (OpenGL) | مش هنا |
| AnimatedDrawings | — | MIT (الريبو متوقف/archived) | أيوه | مش هنا |

## ٤. الأوامر اللي اشتغلت فعلًا

### الصوت: edge-tts

```bash
pip install edge-tts
edge-tts --list-voices | grep ar-EG      # ar-EG-ShakirNeural (راجل) و ar-EG-SalmaNeural (ست)
edge-tts --voice ar-EG-ShakirNeural --file script.txt --write-media ar.mp3
```

قياس: ١٦.٤ ثانية كلام مصري اتولدوا في ٢٦ ثانية (أول تشغيل، فيه اتصال بالسيرفر). الإنجليزي ٩.٨ ثانية.
مفيش API key ومفيش كوتا معلنة، بس محتاج إنترنت في كل مرة (الصوت مش بيتولد محليًا).

### التتر المتزامن: WhisperX

```bash
pip install torch==2.8.0 torchaudio==2.8.0 --index-url https://download.pytorch.org/whl/cpu
pip install whisperx
pip uninstall -y torchvision   # مهم، شوف ملاحظة تحت

whisperx ar.wav --model small --compute_type int8 --language ar \
  --output_format all --output_dir out \
  --initial_prompt "النص اللي بيتقال بالحرف"
```

قياس: ١٦.٤ ثانية صوت اتفرغوا في ٢١ ثانية، وطلع ٢٩ كلمة بتوقيت كل واحدة (start/end/score) في ملف JSON.
موديل المحاذاة العربي بينزل أول مرة لوحده (تقريبًا ١.٢ جيجا) وبعد كده بيشتغل من الكاش.

**أهم حاجة اتعلمناها:** من غير `--initial_prompt` الموديل الصغير بيغلط في المصري جامد
("هنتعلم" بقيت "تدمه"، و"جرب" بقت "قرب"). لما بنديله النص المكتوب كـ initial_prompt بيرجع النص مضبوط
١٠٠٪ وبنفس التوقيت. يعني اكتب السكريبت بنفسك، واديهوله كـ initial_prompt، وسيبه يعمل التوقيت.

### توازن الصوت: ffmpeg-normalize

```bash
pip install ffmpeg-normalize
ffmpeg-normalize ar.wav -o norm/ar_norm.wav -t -14 -c:a pcm_s16le
```

قياس: من ‎-19.9 LUFS لـ ‎-14.3 LUFS (المستوى المعتاد ليوتيوب وريلز).
لو ظهر تحذير "linear normalization reverted to dynamic" سببه إن الـtrue peak عالي، والحل ترفع `-tp` أو تنزل `-t`.

### إزالة الضوضاء: DeepFilterNet

```bash
pip install deepfilternet
deepFilter noisy.wav -o den/     # الناتج: den/noisy_DeepFilterNet3.wav
```

قياس: ١٦.٤ ثانية صوت اتنضفوا في **٠.٤٤ ثانية** (RT factor 0.03، يعني أسرع ٣٣ مرة من الوقت الحقيقي).
على مزيج كلام + ضوضاء وردية قوية: طاقة الترددات العالية (٣ إلى ٨ كيلو) نزلت من ‎-12.9 لـ ‎-15.4 ديسيبل.
الملاحظة الأمينة: بيشيل ضوضاء الخلفية الثابتة والهواء كويس، لكن مش سحر، الكلام اللي فيه ضوضاء بنفس شدته لسه بيتأثر.

### فصل الصوت: Demucs

```bash
pip install demucs
demucs --two-stems=vocals -n htdemucs -j 1 --segment 7 -o sep input.wav
```

قياس: ٦ ثواني صوت اتفصلوا في ١١.٥ ثانية (تقريبًا ضعف الوقت الحقيقي). الناتج `vocals.wav` و`no_vocals.wav`.
على جهاز ٢ جيجا ده مقبول لمقطع قصير، لكن لملف ١٠ دقايق هياخد حوالي ٢٠ دقيقة.

### تفريغ الخلفية: rembg

```bash
pip install "rembg[cli]"    # مهم: الحزمة الأساسية ناقصة مكتبات الـCLI (click, filetype)
rembg i photo.jpg cut.png
```

قياس: صورة ٩٦٠×٦٤٠ اتفصلت في ٥.٩ ثانية (أول مرة بينزل موديل u2net، ١٧٦ ميجا). الناتج RGBA بقناة شفافية كاملة.

### تكبير الصور: Real-ESRGAN

```bash
pip install torch==2.8.0 torchvision==0.23.0 --index-url https://download.pytorch.org/whl/cpu
pip install realesrgan gfpgan facexlib
# ترقيع مطلوب: basicsr 1.4.2 بيستورد وحدة اتشالت من torchvision
sed -i 's/from torchvision.transforms.functional_tensor import rgb_to_grayscale/from torchvision.transforms.functional import rgb_to_grayscale/' \
  ~/venvs/esrgan/lib/python3.10/site-packages/basicsr/data/degradations.py
```

```python
from basicsr.archs.rrdbnet_arch import RRDBNet
from realesrgan import RealESRGANer
import cv2
img = cv2.imread("crop.jpg")
model = RRDBNet(num_in_ch=3, num_out_ch=3, num_feat=64, num_block=23, num_grow_ch=32, scale=2)
up = RealESRGANer(scale=2, model_path="weights/RealESRGAN_x2plus.pth", model=model,
                  tile=192, tile_pad=10, pre_pad=0, half=False)
out, _ = up.enhance(img, outscale=2)
cv2.imwrite("upscaled.png", out)
```

قياس: ٣٢٠×٣٢٠ بقت ٦٤٠×٦٤٠ في **٥.٥ ثانية**. الوزن `RealESRGAN_x2plus.pth` (٦٧ ميجا) من صفحة إصدارات الريبو.

### المونتاج بالكود: MoviePy

```python
from moviepy import ColorClip, TextClip, CompositeVideoClip, AudioFileClip
txt = "تعلّم إنجليزي في ١٠ دقايق"        # النص الخام، من غير أي معالجة
bg = ColorClip(size=(1080,1920), color=(20,30,60), duration=4)
t = TextClip(text=txt, font="/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf",
             font_size=90, color="white", method="label")
final = CompositeVideoClip([bg, t.with_position("center")]).with_audio(AudioFileClip("ar.wav").subclipped(0,4))
final.write_videofile("out.mp4", fps=30, codec="libx264", audio_codec="aac", preset="ultrafast", logger=None)
```

قياس: ٤ ثواني ١٠٨٠×١٩٢٠ اتصنعوا في ٦.٦ ثانية.

## ٥. الدروس اللي وفرت وقت (اقرأها قبل ما تعيد الاختبار)

1. **العربي في Pillow مش محتاج arabic-reshaper ولا python-bidi.** Pillow هنا متبني بـ raqm (شكل الحروف + اتجاه من اليمين لليسار). لو استخدمت `get_display` معاه، النص بيتقلب مرتين ويطلع مقلوب (حصل فعلًا في أول نسخة). الصح:
   `d.text(xy, "نص عربي", font=f, direction="rtl", language="ar")`.
   التأكيد: `from PIL import features; features.check('raqm')` بيرجع True.
2. **العربي في التتر المحروق (libass) بيتشكل لوحده.** اكتب النص في ملف التتر بالترتيب المنطقي، من غير أي reshaper، وحدد خط عربي:
   `force_style='FontName=Noto Sans Arabic'`.
3. **اكتب التتر بصيغة ASS مش SRT** لو عايز تحكم في المكان والحجم بالبكسل. SRT مع `force_style` بيتحسب على PlayResY الافتراضي (٢٨٨) فالتتر بيطلع في نص الشاشة بدل تحت. ASS بترويسة `PlayResX: 1080` و`PlayResY: 1920` بتديك بكسل حقيقي، و`MarginV` بيتحكم في الارتفاع بدقة.
4. **torchvision بيتخانق مع transformers.** لو ظهر `operator torchvision::nms does not exist` أو `Could not import module 'Wav2Vec2ForCTC'` في بيئة WhisperX، الحل `pip uninstall -y torchvision` (WhisperX مش محتاجها). الحل التاني تثبت نسخة `+cpu` المطابقة من فهرس PyTorch.
5. **auto-editor مابتشتغلش على Ubuntu 22.04.** الحزمة على PyPI فيها ملف تنفيذي Rust محتاج glibc 2.38 (يعني Ubuntu 24.04 أو أحدث)، والنسخة القديمة 23.32.1 بتطلب `ae-ffmpeg==1.1.*` مش موجود على PyPI. البديل الشغال: `silencedetect` بتاع ffmpeg (شوف تحت).
6. **`rembg` لازم تتثبت بـ `rembg[cli]`** وإلا الـCLI بيقع على `No module named 'click'`.
7. **yt-dlp على يوتيوب من سيرفر**: يوتيوب بيرد بـ "Sign in to confirm you're not a bot". الحل تمرر كوكيز متصفح (`--cookies-from-browser`) أو تستخدم مصدر مباشر. الروابط المباشرة بتشتغل عادي.
8. **WhisperX بيموت على ٢ جيجا** لو حاولت `--model medium`. أقصى حاجة `small` مع `--compute_type int8`.

## ٦. البديل الشغال لـ auto-editor: قص الصمت بـ ffmpeg

```bash
# ١) اعرف فين الصمت
ffmpeg -hide_banner -i input.mp4 -af "silencedetect=noise=-35dB:d=0.4" -f null - 2>&1 | grep silence_

# ٢) اقص الفترات الصامتة وقصّر الفيديو
ffmpeg -i input.mp4 -vf "select='not(between(t,2.0,4.0))',setpts=N/FRAME_RATE/TB" \
       -af "aselect='not(between(t,2.0,4.0))',asetpts=N/SR/TB" -c:v libx264 -c:a aac out.mp4
```
اتجرب على مقطع ٦ ثواني: `silencedetect` لقى صمت من ٢.٠٠٠ لـ ٤.٠٠٠ بالثانية، والأمر التاني بيقصه.

## ٧. الأدوات اللي مش هتشتغل هنا، وليه

| الأداة | اللي محتاجاه | البديل العملي |
|---|---|---|
| pyannote (diarization) | توكن Hugging Face + الموافقة على الموديل المقفول (بيرجع 401 GatedRepoError) | WhisperX بيدّي توقيت كلمة بكلمة من غير توكن، وده كفاية للتتر. للفصل بين المتكلمين لازم توكن |
| Wav2Lip | GPU + أوزان مش موجودة على الريبو (Google Drive) + كشف وش | مفيش بديل حقيقي على CPU |
| RIFE (تكرار فريمات) | GPU + أوزان بره الريبو | `ffmpeg -vf minterpolate` بطيء جدًا بس بيشتغل |
| Real-ESRGAN / GFPGAN على فيديو كامل | GPU (على CPU: ٥.٥ ثانية لكل فريم ٣٢٠×٣٢٠) | للصور بس هنا. للفيديو: Kaggle T4 |
| Inochi2D | OpenGL / كارت شاشة | مفيش |
| AnimatedDrawings | GPU + ريبو متوقف (archived) | مفيش |
| Motion Canvas رندر | Chromium headless + ذاكرة | الحزم اتثبتت، الرندر محتاج تجربة على جهاز أكبر |

اللي محتاج GPU يتنقل على **Kaggle T4** (٣٠ ساعة أسبوعيًا مجانًا) أو Colab.

## ٨. خط الإنتاج الكامل لريل ٩:١٦ (اللي اشتغل فعلًا)

```bash
# ١) الصوت
edge-tts --voice ar-EG-ShakirNeural --file script.txt --write-media vo.mp3
ffmpeg -y -i vo.mp3 -ar 48000 -ac 1 vo.wav

# ٢) نضافة وتوازن
deepFilter vo.wav -o den/
ffmpeg-normalize den/vo_DeepFilterNet3.wav -o norm/vo.wav -t -14 -c:a pcm_s16le

# ٣) التتر المتزامن (النص نفسه هو الـinitial_prompt)
whisperx norm/vo.wav --model small --compute_type int8 --language ar \
  --output_format all --output_dir out --initial_prompt "$(cat script.txt)"

# ٤) حوّل كلمات الـJSON لسطور تتر بصيغة ASS (٤ كلمات أو ٣٤ حرف كحد أقصى للسطر)
#    مع PlayResX: 1080 و PlayResY: 1920 و Style للخط Noto Sans Arabic

# ٥) الخلفية + الشخصية المقطوعة (rembg) بـ Pillow، والعربي بـ direction="rtl"

# ٦) التركيب النهائي
ffmpeg -y -loop 1 -i bg.png -i norm/vo.wav -vf "ass=captions.ass" \
  -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 192k -movflags +faststart -shortest reel.mp4
```

قواعد الجودة اللي بنلتزم بيها: ١٠٨٠×١٩٢٠، ٣٠ فريم، `yuv420p`، صوت AAC 192k على ‎-14 LUFS، `+faststart`.

## ٩. الفيديو التجريبي الأول

الملف: `reel3.mp4` (اتولد على الجهاز ده بالخطوات اللي فوق).

- المدة ١٦.٦ ثانية، ١٠٨٠×١٩٢٠، ٣٠ فريم/ثانية، h264 + AAC، الحجم ٦١٨ كيلوبايت.
- الصوت: edge-tts بصوت `ar-EG-ShakirNeural`، متوازن على ‎-14.3 LUFS.
- التتر: من WhisperX بتوقيت الكلمة، محروق بـ libass بخط Noto Sans Arabic.
- الخلفية: تدرج + كارت بالنص الإنجليزي وترجمته + صورة مقطوعة بـ rembg.
- فك الترميز كامل من غير أي خطأ (`ffmpeg -v error -f null -`).
- زمن التركيب: ١٥.٨ ثانية.
