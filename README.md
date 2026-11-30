# AI Mastery — Interactive Courses

Four self-contained, offline-capable web apps for learning AI, built for retention rather than passive reading. Each is a single HTML file with no build step, no dependencies, and no server. Progress is tracked locally in the browser, and you can switch between the courses from a toggle at the top of each app's sidebar.

## The courses

### 🧭 AI Consultant Track — `index.html`
Getting job-ready as an AI consultant: LLM foundations & inference economics, classical ML & decision science, data readiness, retrieval/RAG, agents, evaluation, security (now including classic web attacks and social engineering), deployment & production engineering, economics & procurement, governance, the consulting/case-interview craft, and Module 15 on AI engineering (the architecture ladder, evaluating open-ended outputs, dataset engineering and the data flywheel, inference optimisation).

### 🕸️ Agentic Architecture — `agentic-patterns.html`
Designing production multi-agent systems: the GenAI maturity model, agent-ready LLMs, the adaptation spectrum, ~50 agentic design patterns (coordination, robustness, explainability, human-agent, agent-level, system-level), building agents that learn (the Self-Improvement Flywheel & R⁵), and the frameworks (ADK / CrewAI / LangGraph).

### 📘 Consulting Handbook — `handbook.html`
General consulting as a book you can do: the consulting business, problem solving (key questions, issue trees, workplans), the analyst's toolkit (strategy frameworks, financial math, research, operations tools), storylining and communication, a case-types playbook (growth, market entry, M&A, pricing, cost reduction), and delivering change and client craft. Includes valuation (WACC, DCF and the EV-to-equity bridge, with a DCF calculator) and M&A and pricing cases in the Case Lab.

### 🧠 ML & Deep Learning Foundations — `ml-foundations.html`
The machine learning every AI role still tests, from first principles to interview-ready, in 14 modules: the ML workflow and data leakage, classification metrics, regression and gradient descent, SVMs, trees and ensembles, unsupervised learning and PCA, the probability and maths behind ML, neural networks and backprop, training deep nets well, CNNs and computer vision, RNNs and seq2seq, transformers and LLM internals, generative models (autoencoders, VAEs, GANs, diffusion), ML project strategy (error analysis, bias and variance), and MLOps. It has 26 calculator drills (gradient descent, confusion matrix, Bayes, conv output size, transformer parameter count and more) and seven ML case studies.

## All apps include

- Prose lessons with inline comprehension checks and timed module exams
- Narrated audio for every lesson (Kokoro voice am_michael, pre-generated MP3s in `audio/`; `scripts/build-narration.py` fills in any lesson that has none), with speed control (0.75×–2×, remembered), ±15s skips, auto-play of the next lesson, and lock-screen/headphone controls (`lesson-audio.js`)
- Interactive calculator drills (cost/tokenomics, ROI, KV-cache, consensus, market sizing, …)
- Code-completion and put-it-in-order exercises
- Spaced-repetition flashcards (Leitner boxes; reviews after 1, 3, 7, 16 and 35 days), with a reset button on the Flashcards page
- A self-graded Case Lab of design/consulting challenges
- Added curriculum (extras-consulting.js): 12 new lessons filling interview gaps (caching, prompt engineering, MLOps, text-to-SQL, chunking, vector maths, model training, agent memory, eval metrics, guardrails, streaming/SSE vs WebSockets, fairness) and a new Module 14 on multimodal, voice and Arabic AI, each with checks, notes sections and flashcards
- Study notes: one detailed page per module in all four courses (the added lessons folded into their modules), plus an interview playbook page, with every diagram drawn in SVG and a line to say out loud. Download any page, or the whole course, as a clean PDF with no headers or watermark (notes-*.js, notes.js, pdf/)
- An interview question bank (interview-decks.js): six flashcard decks of real interview questions with model answers (LLM & GenAI, classical ML, deep learning & vision, data science/statistics/SQL, CS fundamentals, behavioural & fit), each shown in the courses it fits
- Flashcard decks: one concept card per term for every module in all four courses (concepts-*.js), a Frameworks deck, the original one-liners, Review due, Quick mix and a definition-first mode (flashdecks.js)
- Each course has its own look: Consulting is navy and brass with serif headings, Agentic is violet with a grotesk/mono pairing and a dot grid, Handbook is terracotta on cream with a book serif, ML is teal on graph paper with IBM Plex (themes.css)
- Phone-friendly: bottom tab bar, a sticky mini audio player while you scroll a lesson, swipe to grade flashcards, larger tap targets (mobile.js, shared by all four courses)
- An Interview playbook (in Frameworks): a router to spot the format, plus scripts for all nine formats (fix it, design it, business case, explain a concept, estimate, coding and take-homes, written case, behavioural and fit, recruiter screen) and questions to ask
- A Frameworks library in the AI Consultant Track: the tech case playbook (six-step process, seven case types, TCO/ROI/payback with a calculator), the six tech consulting frameworks (PPT, Technology Evaluation, ITIL, TOGAF, CMMI, Cloud Adoption), AI consulting frameworks (use-case prioritisation, readiness & maturity, CRISP-DM, build/buy and the adaptation ladder, the AI business case, the autonomy ladder, POC-pilot-production gates, NIST AI RMF, EU AI Act tiers, ADKAR), and a which-framework drill
- A capstone final drawn from every module
- A progress tracker: XP, streak, a 14-day activity graph, and mastery-by-module charts
- Light/dark themes (WCAG AA contrast), keyboard support, and Backup & restore

## Run it

No install needed — just open a file:

```
open index.html            # the consulting course (macOS)
open agentic-patterns.html # the agentic course
open handbook.html         # the consulting handbook
open ml-foundations.html   # the ML & deep learning course
```

All four run fully offline and make zero external network calls.

## Deploy it

Hosted on **Cloudflare Workers** as a static-assets Worker. The files are self-contained, so there is no build step.

1. In the Cloudflare dashboard, go to Workers & Pages, click **Create**, then **Import a repository**, and pick this GitHub repo.
2. Name the Worker `ai-mastery` (it must match `name` in `wrangler.jsonc`). Leave the build command empty, keep the deploy command `npx wrangler deploy`, and leave the root directory as `/`.
3. Deploy. Every push to `main` redeploys.

`wrangler.jsonc` publishes the repo root as static assets, and `.assetsignore` keeps repo-only files (scripts, README, config) off the site. Cloudflare serves `index.html` at `/` and drops the `.html` extension from the other courses (`/agentic-patterns`, `/handbook`, `/ml-foundations`); the in-app course toggle's `.html` links redirect there automatically. Caching rules live in `_headers`: pages and scripts always revalidate so a deploy shows up immediately, while `audio/` and `pdf/` are cached for a day.

Deploy from the Git connection rather than running `wrangler deploy` in your own copy of this folder: the local folder holds the source book PDFs, which are git-ignored and must never be published.

Any other static host also works (GitHub Pages, Netlify).

## Progress & data

Each course stores progress in its own `localStorage` key (`aict_v1` / `agentic_v1` / `handbook_v1` / `mlfound_v1`), so they never clobber each other. Progress persists across sessions on the same URL/browser but does not sync across devices — use each app's **Backup & restore** button to move progress between browsers or hosts.

## Notes

- The courses are original, condensed teaching material written to accompany their source books — not reproductions of them. The source PDFs are intentionally excluded from this repo (see `.gitignore`). The `pdf/` folder holds only the generated study-notes PDFs; rebuild them after editing notes with `python3 scripts/build-notes-pdfs.py`.
- Perishable facts (model names, prices, regulations) are dated in-place; re-verify them as of mid-2026.
