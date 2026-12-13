# قالب 02: تعليق صوتي وتتر متزامن

**الوقت المتوقع:** 5 إلى 20 دقيقة.
**الأدوات:** Kokoro (أو Coqui للعربي)، faster-whisper، FFmpeg.
**التكلفة:** صفر.

---

## 1) التعليق الصوتي

```python
# tts.py
from kokoro import KPipeline
import soundfile as sf

pipeline = KPipeline(lang_code='a')
text = open('script.txt', encoding='utf-8').read()
for i, (gs, ps, audio) in enumerate(pipeline(text, voice='af_heart')):
    sf.write(f"parts/part_{i:03d}.wav", audio, 24000)
```

```bash
pip install kokoro soundfile
mkdir -p parts
python tts.py
printf "file '%s'\n" parts/*.wav > parts.txt
ffmpeg -f concat -safe 0 -i parts.txt -c copy voice.wav
```

**للصوت العربي:** Kokoro أصواته الأساسية إنجليزي. استخدم Coqui TTS
(https://github.com/coqui-ai/TTS) أو أي موديل عربي مفتوح على Hugging Face.

## 2) تنقية الصوت (لو التسجيل فيه ضوضاء)

```bash
pip install deepfilternet
deepFilter input.wav --output-dir clean/
```

## 3) التفريغ والتتر

```bash
pip install faster-whisper
bash workflows/templates/transcribe.sh voice.wav voice.srt small
```

- الموديلات المتاحة: `tiny`, `base`, `small`, `medium`, `large-v3`.
- للعربي: `small` أقل حاجة مقبولة، و`medium` أو `large-v3` أدق.
- أول تشغيل بينزّل الموديل مرة واحدة بس، وبعدها بيشتغل أوفلاين.

## 4) توقيت أدق لكل كلمة

```bash
pip install whisperx
python -c "import whisperx; print('جاهز')"
```

WhisperX بيطلع توقيت لكل كلمة، وده اللي بيمنع التتر إنه يظهر بدري أو يتأخر عن الصوت.

## 5) نسختين من التتر

```bash
# نسخة محروقة (مش بتتشال)
ffmpeg -i video.mp4 -vf "subtitles=voice.srt:force_style='FontName=Arial,FontSize=22'" -c:a copy hard.mp4

# نسخة قابلة للإطفاء
ffmpeg -i video.mp4 -i voice.srt -c copy -c:s mov_text soft.mp4
```

> نصيحة: ارفع النسخة القابلة للإطفاء للمنصات اللي بتدعم التتر المدمج، لأنها بتدي المشاهد حرية الإطفاء.
