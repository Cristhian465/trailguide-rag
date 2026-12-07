# TrailGuide RAG

A browser-based retrieval-augmented generation demo that answers questions about a fictional trail park.

[Live demo](https://cristhian465.github.io/trailguide-rag/) · [Deployment runs](https://github.com/Cristhian465/trailguide-rag/actions)

## Run locally

```sh
git clone https://github.com/Cristhian465/trailguide-rag.git
cd trailguide-rag
python -m http.server 8000
```

Open http://localhost:8000. The first supported question downloads [FLAN-T5 small ONNX weights](https://huggingface.co/Xenova/flan-t5-small) and the runtime. Transformers.js WebAssembly backend runs text generation on the device. Questions and passages are processed in the browser. No API key is required.

## How it works

- `rag.mjs` ranks the guide's passages using weighted lexical overlap, then applies a query coverage threshold.
- `app.mjs` passes up to three passages to FLAN-T5 small as prompt context and displays the original excerpts separately.
- `node --test rag.test.mjs` checks ranking, abstention and prompt construction. It runs without downloading a model.
- GitHub Actions runs the checks and publishes the static app to GitHub Pages when changes land on `main`.

Try **When does Cedar Loop close?** and compare the answer with the hours passage. **Who invented the telescope?** demonstrates the out-of-scope response.

The guide is fictional. Keyword retrieval can miss paraphrases and a generated answer can still be incorrect. Compare it with the displayed passages.

