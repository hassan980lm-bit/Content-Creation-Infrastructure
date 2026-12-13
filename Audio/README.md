# 🎙️ Audio: الصوت، من التعليق للتفريغ

المرحلة التانية: من نص لمقروء بصوت طبيعي، ومن تسجيل لتفريغ مكتوب.

## التعليق الصوتي (TTS)

| الأداة | الرخصة | بتعمل إيه | اللينك |
|---|---|---|---|
| **Kokoro** | Apache-2.0 | تعليق صوتي خفيف وسريع وجودته عالية. **الاختيار الأول** لأن موديله صغير (82M) وبيشتغل من غير كارت شاشة. | https://github.com/hexgrad/kokoro |
| **Piper** | MIT | تعليق صوتي سريع جدًا على Raspberry Pi وأجهزة ضعيفة. ⚠️ المشروع متوقف عن التطوير (archived) لكنه لسه بيشتغل. | https://github.com/rhasspy/piper |
| **Coqui TTS** | MPL-2.0 | مجموعة كبيرة من الأصوات واللغات، فيها دعم عربي. تطويره بقى بطيء. | https://github.com/coqui-ai/TTS |

## التفريغ (صوت ← نص)

| الأداة | الرخصة | بتعمل إيه | اللينك |
|---|---|---|---|
| **faster-whisper** | MIT | نفس دقة Whisper لكن أسرع وأخف على الذاكرة. **الاختيار الأول** للتفريغ. | https://github.com/SYSTRAN/faster-whisper |
| **Whisper** | MIT | الموديل الأصلي من OpenAI. مرجع الدقة، أبطأ شوية. | https://github.com/openai/whisper |
| **whisper.cpp** | MIT | نفس Whisper مكتوب بـ C++، بيشتغل على أي جهاز من غير Python. | https://github.com/ggml-org/whisper.cpp |
| **WhisperX** | BSD-2-Clause | تفريغ + توقيت لكل كلمة. ده اللي بنستخدمه لما نطلع تتر متزامن. | https://github.com/m-bain/whisperX |

## تنقية الصوت

| الأداة | الرخصة | بتعمل إيه | اللينك |
|---|---|---|---|
| **DeepFilterNet** | MIT / Apache-2.0 | بتشيل ضوضاء الخلفية والرنة من التسجيلات. | https://github.com/Rikorose/DeepFilterNet |

## أوامر البداية

**1) تعليق صوتي بـ Kokoro**: احفظ ده في `tts.py`:

```python
from kokoro import KPipeline
import soundfile as sf

pipeline = KPipeline(lang_code='a')            # a = إنجليزي أمريكي
text = "Welcome to the channel."
for i, (gs, ps, audio) in enumerate(pipeline(text, voice='af_heart')):
    sf.write(f"part_{i}.wav", audio, 24000)    # 24 كيلو هرتز
```

```bash
pip install kokoro soundfile
python tts.py
```

**2) تفريغ سريع**: استخدم `workflows/templates/transcribe.sh`:

```bash
pip install faster-whisper
bash ../workflows/templates/transcribe.sh voice.wav voice.srt
```

**3) تفريغ بتوقيت كل كلمة (للتتر المتزامن)**:

```bash
pip install whisperx
```

> ملاحظة: Kokoro أصواته الأساسية إنجليزي. للعربي استخدم Coqui TTS أو أي موديل عربي مفتوح على Hugging Face.

## اللي بيروح للمرحلة اللي بعدها

- `voice.wav`: التعليق الصوتي كامل.
- `voice.srt`: التتر المتزامن مع الصوت.
