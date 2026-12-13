# 🖼️ Visuals: الصور والمرئيات

المرحلة التالتة: كل الصور اللي هتظهر في الفيديو، من التوليد لإزالة الخلفية.

## توليد الصور

| الأداة | الرخصة | بتعمل إيه | اللينك |
|---|---|---|---|
| **ComfyUI** | GPL-3.0 | واجهة عُقد (nodes) لتوليد الصور بموديلات Stable Diffusion و Flux. **الاختيار الأول** لأنه بيشتغل على 6 جيجا VRAM وبيسمح بتشغيل متسلسل (API) للصور بالعشرات. | https://github.com/Comfy-Org/ComfyUI |
| **Stable Diffusion WebUI** | AGPL-3.0 | واجهة ويب كاملة وسهلة، مناسبة للتجربة اليدوية والـ inpainting. | https://github.com/AUTOMATIC1111/stable-diffusion-webui |
| **Diffusers** | Apache-2.0 | مكتبة Hugging Face، بتشغّل أي موديل صورة بكود قصير. مناسبة للتشغيل البرمجي من داخل سكريبت. | https://github.com/huggingface/diffusers |

> ملاحظة رخصة: ComfyUI و WebUI رخصتهم GPL/AGPL، يعني استخدامهم في مشروعك الشخصي عادي جدًا. الالتزام بيبقى لو بعت البرنامج نفسه معدّل لطرف تاني.

## إزالة الخلفية ومعالجة الصور

| الأداة | الرخصة | بتعمل إيه | اللينك |
|---|---|---|---|
| **rembg** | MIT | بتشيل خلفية أي صورة بأمر واحد، وبتشتغل على CPU. **الاختيار الأول**. | https://github.com/danielgatis/rembg |
| **backgroundremover** | MIT | نفس الفكرة، وكمان بتشتغل على الفيديو. | https://github.com/nadermx/backgroundremover |
| **Pillow** | MIT-CMU | قص، تحجيم، كتابة نص على الصورة، تحويل الصيغ. | https://github.com/python-pillow/Pillow |
| **OpenCV** | Apache-2.0 | معالجة متقدمة: تثبيت، تتبع، تحسين ألوان. | https://github.com/opencv/opencv |

## أوامر البداية

```bash
# إزالة خلفية صورة
pip install rembg
rembg i input.jpg output.png

# إزالة خلفية فيديو
pip install backgroundremover
backgroundremover -i input.mp4 -o output.mp4

# تحجيم دفعة صور لمقاس 1080p بمقاس موحّد
pip install Pillow
python -c "import glob;from PIL import Image
for f in glob.glob('shots/*.png'):
    im=Image.open(f); im.thumbnail((1920,1080)); im.save(f.replace('.png','_1080.png'))"
```

## إزاي بنستخدمهم مع بعض

1. **ComfyUI** يولّد صورة لكل مشهد (أو مجموعة مشاهد).
2. **rembg** يشيل خلفيتها لو هنحطها على خلفية تانية أو نص.
3. **Pillow** يوحّد المقاسات ويحط أي نص ثابت على الصورة.
4. الصور النهائية بتترتب بأسماء `01.png`, `02.png` وتتحط في مجلد واحد، وده اللي المونتاج بيقرأه.

## اللي بيروح للمرحلة اللي بعدها

مجلد `shots/` فيه صور مرقّمة بالترتيب.
