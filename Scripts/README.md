# ✍️ Scripts: الفكرة، البحث، وكتابة السكريبت

المرحلة الأولى: من موضوع عام لكلام جاهز يتقال في الفيديو.

## الأدوات

| الأداة | الرخصة | بتعمل إيه | اللينك |
|---|---|---|---|
| **Ollama** | MIT | بتشغّل موديلات لغوية مجانية على جهازك (Qwen، Llama، Gemma). مفيش فلوس، مفيش مفتاح، مفيش إنترنت بعد التحميل الأول. | https://github.com/ollama/ollama |
| **llama.cpp** | MIT | نفس الفكرة بشكل أخف، بيشتغل على CPU عادي من غير كارت شاشة. | https://github.com/ggml-org/llama.cpp |
| **STORM** | MIT | بتعمل بحث من مصادر حقيقية وتطلع مسودة مقال منظمة. مفيدة كأساس للسكريبت. | https://github.com/stanford-oval/storm |
| **crawl4ai** | Apache-2.0 | بتسحب نص الصفحات وتحوّله لماركداون نضيف، عشان البحث يبقى على محتوى حقيقي مش على تخمين. | https://github.com/unclecode/crawl4ai |
| **MarkItDown** | MIT | بتحوّل PDF و Word و PowerPoint لماركداون، عشان الموديل يقرأها. | https://github.com/microsoft/markitdown |
| **Transformers** | Apache-2.0 | مكتبة Hugging Face لتشغيل أي موديل مفتوح جاهز. | https://github.com/huggingface/transformers |

## إزاي بنستخدمهم مع بعض

1. **crawl4ai** بتجيب المادة الخام من المواقع (نص نضيف).
2. **MarkItDown** بتحوّل أي PDF أو ملف عميل لماركداون.
3. **Ollama** (أو **llama.cpp**) بتكتب السكريبت بأسلوبنا من المادة دي.
4. **STORM** لما نكون محتاجين بحث أوسع ومسودة أولى منظمة.

## أوامر البداية

```bash
# 1) Ollama
ollama pull qwen2.5:7b          # موديل متوازن، بيشتغل على 8 جيجا رام
ollama run qwen2.5:7b "اكتب سكريبت فيديو 60 ثانية عن ..."

# 2) تحويل ملف لماركداون
pip install markitdown
markitdown "input.pdf" > source.md

# 3) STORM (بحث بمصادر)
git clone https://github.com/stanford-oval/storm && cd storm
pip install -r requirements.txt
streamlit run examples/storm_examples/run_storm_wiki_gpt.py
```

> نصيحة ترشيد: خلّي الموديل الصغير للشغل السريع (3B)، والـ7B للسكريبت النهائي بس.

## اللي بيروح للمرحلة اللي بعدها

ملف `script.md` فيه السكريبت مقسوم لمشاهد: كل سطر = جملة واحدة تتحوّل لصوت، وكل مشهد ليه صورة.
