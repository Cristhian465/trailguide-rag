import { buildPrompt, retrieve } from "./rag.mjs";

const form = document.querySelector("#ask");
const questionInput = document.querySelector("#question");
const answer = document.querySelector("#answer");
const status = document.querySelector("#status");
const sourceList = document.querySelector("#sources");
const sourcesEmpty = document.querySelector("#sources-empty");
const buttons = [...form.querySelectorAll("button")];
const submit = form.querySelector("button[type=submit]");
let generatorPromise;

function getGenerator() {
  generatorPromise ??= (async () => {
    const { env, pipeline } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");
    env.allowLocalModels = false;
    env.backends.onnx.wasm.numThreads = 1;
    return pipeline("text2text-generation", "Xenova/flan-t5-small", {
      device: "wasm",
      dtype: "q8",
      progress_callback(event) {
        if (event.status === "progress" && Number.isFinite(event.progress)) {
          status.textContent = `Downloading ${event.file} (${Math.round(event.progress)}%)…`;
        }
      }
    });
  })().catch(error => {
    generatorPromise = undefined;
    throw error;
  });
  return generatorPromise;
}

function showSources(sources) {
  const rows = sources.map(({ title, text }) => {
    const item = document.createElement("li");
    const label = document.createElement("strong");
    label.textContent = title;
    const excerpt = document.createElement("p");
    excerpt.textContent = text;
    item.append(label, excerpt);
    return item;
  });
  sourceList.replaceChildren(...rows);
  sourcesEmpty.hidden = rows.length > 0;
  sourcesEmpty.textContent = "No passages met the relevance threshold.";
}

for (const button of form.querySelectorAll(".examples button")) {
  button.addEventListener("click", () => {
    questionInput.value = button.textContent;
    form.requestSubmit(submit);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const question = questionInput.value.trim();
  status.textContent = "";
  if (!question) {
    showSources([]);
    answer.textContent = "Enter a question about the trail park.";
    return;
  }
  const sources = retrieve(question);
  showSources(sources);
  if (!sources.length) {
    answer.textContent = "I couldn’t find enough information in the trail guide to answer that.";
    return;
  }

  for (const button of buttons) button.disabled = true;
  questionInput.readOnly = true;
  answer.textContent = "Preparing an answer…";
  status.textContent = "Loading the language model…";
  try {
    const generate = await getGenerator();
    status.textContent = "Generating from the retrieved passages…";
    const [result] = await generate(buildPrompt(question, sources), {
      max_new_tokens: 48,
      do_sample: false
    });
    answer.textContent = result?.generated_text?.trim() || "The model returned an empty answer. Check the retrieved passages below.";
    status.textContent = "";
  } catch (error) {
    console.error(error);
    answer.textContent = "The model could not generate an answer. You can read the retrieved passages below.";
    status.textContent = "Try again after checking your connection or use another browser.";
  } finally {
    for (const button of buttons) button.disabled = false;
    questionInput.readOnly = false;
  }
});
