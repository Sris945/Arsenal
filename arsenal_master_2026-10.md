# SRI'S ARSENAL — MASTER KNOWLEDGE BASE

**Master source:** https://ssarsenal.netlify.app/

> This is the single master document combining the complete visible Arsenal page inventory with every researched addition collected afterwards. Future batches should be appended to this same master dataset after research and deduplication.

## Inventory

- **Live Arsenal page snapshot:** 74 visible records
- **Researched additions:** 46 unique records
- **Research-note principles:** 5
- **Existing canonical records tracked for update-only handling:** Perplexica, AnythingLLM, AutoResearch

## Cursor import protocol

1. Inspect the repository's current Arsenal data model before changing anything.
2. Treat `PAGE SNAPSHOT` as the existing inventory and preserve it.
3. Treat `RESEARCHED ADDITIONS` as the expansion set.
4. Deduplicate by normalized name and canonical URL before writing.
5. Preserve the existing UI, category enums, filters, tags, search and styling unless explicitly changing them.
6. Map name, category, subcategory/type, URL, description, tags and note/source onto the existing schema.
7. Run build/lint/tests, then verify cards, filters, search and links.
8. Report the modified files and any URLs requiring manual verification.

---

# PAGE SNAPSHOT

Everything below is carried over from the live page, including descriptions, links, tags and source notes.

## My Tool Stack

### Web Development & UI

#### React JS
**Link:** https://react.dev/
**Description:** Component-based UI library by Meta. Core of most modern web stacks — used with Vite, Next.js, or standalone. Hook-based state, JSX, ecosystem of 50K+ packages.
**Tags:** javascript components hooks jsx
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Astro
**Link:** https://astro.build/
**Description:** Islands architecture — ships zero JS by default. Use any UI framework (React, Vue, Svelte) in islands. Best for content-heavy sites, portfolios, docs. Incredible performance out of the box.
**Tags:** ssg islands zero-js fast
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### anime.js
**Link:** https://animejs.com/
**Description:** Lightweight JS animation library. Works with CSS, SVG, DOM, and JS objects. Flexible easing, timelines, staggering. 48K GitHub stars. Perfect for micro-interactions and page transitions.
**Tags:** animation svg timelines 48K⭐
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Figma
**Link:** https://figma.com/
**Description:** Industry-standard collaborative design tool. Components, auto-layout, prototyping, dev mode with CSS export. Free tier available. Now includes AI features (Make Designs, Rename Layers).
**Tags:** design prototype components collab
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Whimsical + Miro
**Link:** https://whimsical.com/
**Additional links:** https://whimsical.com/ · https://miro.com/
**Description:** Whimsical: fast flowcharts, wireframes, sticky notes. Clean aesthetic. Miro: full infinite canvas whiteboard for team collaboration, workshops, system diagrams. Both have generous free tiers.
**Tags:** flowcharts whiteboard diagrams
**Note / Source:** Primary link is Whimsical; companion link is Miro. From tool_stack.txt · Updated 01/02/2026

#### Canva + Google Stitch
**Link:** https://canva.com/
**Additional links:** https://canva.com/ · https://stitch.withgoogle.com/
**Description:** Canva: drag-drop design for social, presentations, docs. Huge template library. AI image + text generation built in. Google Stitch: Google's AI-powered UI design and prototyping tool (Workspace Labs).
**Tags:** templates social-media AI design
**Note / Source:** Primary link is Canva; companion link is Google Stitch. From tool_stack.txt · Updated 01/02/2026

### AI-Integrated Development (Vibe Coding)

#### bolt.new
**Link:** https://bolt.new/
**Description:** Prompt → full-stack app in browser. Runs Node.js in WebContainer, installs packages, runs dev server — all in-browser. Supports React, Vue, Svelte, Next, Astro. Can deploy to Netlify in one click.
**Tags:** full-stack in-browser deploy
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Lovable
**Link:** https://lovable.dev/
**Description:** Prompt → full React + Supabase app with authentication, database, and deployment. Stronger at production-quality frontend than most competitors. Great for SaaS prototypes.
**Tags:** react supabase saas
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### v0 by Vercel
**Link:** https://v0.dev/
**Description:** Describe UI → get React + Tailwind + shadcn/ui component code. Best for generating specific UI components rather than full apps. Integrates directly with Vercel deploy pipeline.
**Tags:** ui-gen shadcn tailwind components
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Replit
**Link:** https://replit.com/
**Description:** Browser-based IDE that runs any language. Replit Agent can build full apps from scratch. Instant deploy with replit.app domain. Good for quick prototypes and Python scripts without local setup.
**Tags:** cloud-ide agent deploy python
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Manus + Emergent + Rocket.new + Hostinger Horizons + Firebase Studio + Opencode AI
**Link:** https://manus.im/
**Additional links:** https://manus.im/ · https://firebase.google.com/ · https://rocket.new/
**Description:** Manus: agentic AI that browses, codes, deploys autonomously. Emergent: AI app builder. Rocket.new: fast app scaffolding. Hostinger Horizons: AI web builder. Firebase Studio: Google's AI-powered Firebase development environment. Opencode AI: OSS AI coding assistant.
**Tags:** manus emergent firebase opencode
**Note / Source:** Grouped entry preserved from the live Arsenal page.

### IDEs & Coding Assistants

#### Cursor
**Link:** https://cursor.sh/
**Description:** VSCode fork with deep AI integration. Tab completion, multi-file edits (Composer), inline chat, codebase understanding. Supports Claude, GPT-4, Gemini as backends. Most popular AI IDE in the market right now.
**Tags:** AI completion composer VSCode-fork
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Kiro + TRAE
**Link:** https://kiro.dev/
**Additional links:** https://kiro.dev/ · https://trae.ai/
**Description:** Kiro: Amazon's new AI IDE with agentic coding capabilities — specs-driven development from requirements to implementation. TRAE: ByteDance's AI IDE, free unlimited Claude + GPT-4 access, strong coding agent.
**Tags:** kiro trae agentic free
**Note / Source:** Primary link is Kiro; companion link is TRAE.

#### Claude Code CLI
**Link:** https://claude.ai/code
**Description:** Anthropic's official terminal agent. Reads entire codebases, writes + runs code, runs tests, commits to git — all from the command line. Uses Claude Opus 4 / Sonnet 4. The foundation of the 'Built with Opus 4.7' hackathon.
**Tags:** terminal agentic git anthropic
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Wispr Flow
**Link:** https://wisprflow.com/
**Description:** System-wide voice dictation that works in any app. Trained on developer vocabulary — handles code, terminal commands, variable names. Hold a hotkey, speak, release. Works in VSCode, Cursor, browser, Slack, everywhere.
**Tags:** voice dictation system-wide productivity
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Antigravity (Awesome Skills)
**Link:** https://github.com/
**Description:** Listed under IDEs in your stack — it's a skill library that extends Claude Code, Cursor, Gemini CLI with pre-built agentic playbooks. 21,000+ stars. V7.1.0 Stars Patch. Universal across all major AI coding assistants.
**Tags:** 21K⭐ skills agentic MIT
**Note / Source:** Live page links to a GitHub source without a specific repository URL.

### Chatbots & AI Assistants

#### ChatGPT
**Link:** https://chat.openai.com/
**Description:** GPT-4o, o1, o3 models. Best for: structured reasoning, coding, long documents, custom GPTs, browsing, image gen (DALL-E). Still the most widely used AI assistant globally.
**Tags:** GPT-4o o1 DALL-E GPTs
**Note / Source:** Live page preserves the legacy chat.openai.com URL.

#### Claude
**Link:** https://claude.ai/
**Description:** Claude Opus 4, Sonnet 4, Haiku 4.5. Best for: long documents, nuanced writing, coding, research, honest reasoning. The tool used to build this very page. Artifacts feature for rendering HTML/React inline.
**Tags:** Opus-4 Sonnet-4 Artifacts long-context
**Note / Source:** From live Arsenal page.

#### Gemini
**Link:** https://gemini.google.com/
**Description:** Gemini 2.5 Pro with 1M token context. Best for multimodal tasks (image+text), Google Workspace integration, long document analysis, code execution. Deep Search mode for research.
**Tags:** multimodal 1M-context Google search
**Note / Source:** From live Arsenal page.

#### Perplexity
**Link:** https://perplexity.ai/
**Description:** Real-time web search + citations in every answer. Best for current events, fact-checking, and academic research. Pro version adds GPT-4, Claude, Sonar models. Deep Research mode for multi-step investigation.
**Tags:** search citations real-time research
**Note / Source:** From live Arsenal page.

#### DeepSeek + Grok + Meta AI
**Link:** https://deepseek.com/
**Additional links:** https://deepseek.com/ · https://x.ai/grok · https://meta.ai/
**Description:** DeepSeek R1/V3: open-weights Chinese model matching GPT-4 at near-zero cost. Grok (X): real-time X/Twitter data access, image gen, less filtered. Meta AI: built into Instagram/WhatsApp, Llama models, good for casual queries.
**Tags:** deepseek R1 Grok Meta-AI open-weights
**Note / Source:** Grouped entry preserved from live page.

#### GitHub Copilot + Poe
**Link:** https://github.com/copilot
**Additional links:** https://github.com/copilot · https://poe.com/
**Description:** Copilot: inline code completion in VSCode + GitHub PRs. Copilot Workspace can turn issues into full PRs. Poe: model aggregator — access Claude, GPT, Gemini, custom bots, and community bots in one feed. Also: gpai for AI visualization.
**Tags:** copilot poe model-aggregator
**Note / Source:** Grouped entry preserved from live page.

### Debugging

#### Sentry
**Link:** https://sentry.io/
**Description:** Real-time error tracking for JS, Python, React, Node, and 100+ platforms. Captures stack traces, user context, breadcrumbs. AI Autofix suggests fixes directly in the dashboard. Free tier: 5K errors/month.
**Tags:** error-tracking stack-traces alerts AI-fix
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Gwen Bot (Local)
**Link:** No public link listed on the live page
**Description:** Custom local debugging bot — likely built on Ollama/local LLM stack. Handles codebase-specific debugging queries without sending code to external APIs. Keeps sensitive project code private.
**Tags:** local private custom ollama
**Note / Source:** Personal/local tool with no public URL listed on the page.

### Local LLMs & Inference

#### Ollama
**Link:** https://ollama.ai/
**Additional links:** https://ollama.ai/ · https://github.com/ollama/ollama
**Description:** Run Llama 3, Mistral, Qwen, DeepSeek, Phi, Gemma locally via CLI. `ollama run llama3` is all it takes. REST API compatible with OpenAI format — drop-in for SAGE's Ollama-first architecture. macOS, Linux, Windows.
**Tags:** llama3 mistral CLI OpenAI-compatible
**Note / Source:** Primary link is Ollama; companion link is GitHub.

#### LM Studio
**Link:** https://lmstudio.ai/
**Description:** GUI for discovering, downloading and running GGUF models locally. Built-in chat UI, local server with OpenAI-compatible API, model performance metrics. Easiest way to get started with local inference on desktop.
**Tags:** GGUF GUI local-server huggingface
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### HuggingFace + StarCoder
**Link:** https://huggingface.co/
**Description:** HuggingFace: largest open model hub — 700K+ models, datasets, Spaces. `transformers`, `diffusers`, `datasets` libraries. StarCoder: HF's own code-focused LLM trained on 80+ programming languages — good for local code completion.
**Tags:** transformers 700K+-models starcoder datasets
**Note / Source:** Grouped entry preserved from live page.

#### PersonaPlex 7B
**Link:** No public link listed on the live page
**Description:** Custom/internal real-time conversational voice model at 7B parameters. Listed in your stack as a local LLM — likely used for voice-based agent interactions or the SAGE voice interface layer. Low-latency design for real-time dialog.
**Tags:** voice real-time 7B conversational
**Note / Source:** Personal/internal entry; no public URL listed on the page.

### AI Workflow Automation

#### Make (Integromat)
**Link:** https://make.com/
**Description:** Visual drag-drop automation with 1,500+ app integrations. More powerful than Zapier for complex branching logic. Free tier: 1,000 ops/month. Handles webhooks, HTTP requests, data transformation natively.
**Tags:** 1500+-apps webhooks no-code branching
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### n8n
**Link:** https://n8n.io/
**Additional links:** https://n8n.io/ · https://github.com/n8n-io/n8n
**Description:** Open-source workflow automation — self-host on your VPS for free. Code nodes (JS/Python) for custom logic. Native AI Agent nodes with LangChain integration. Docker: `docker run -it --rm -p 5678:5678 n8nio/n8n`.
**Tags:** self-hosted open-source code-nodes LangChain
**Note / Source:** Primary link is n8n; companion link is GitHub.

#### Zapier + UiPath + Power Automate
**Link:** https://zapier.com/
**Additional links:** https://zapier.com/ · https://uipath.com/
**Description:** Zapier: simple, reliable, 5,000+ integrations — best for non-technical clients. UiPath: enterprise RPA, records desktop actions, automates legacy desktop software. MS Power Automate: deep Office 365 + Azure integration. Google Opal: Google's experimental automation tool.
**Tags:** RPA enterprise zapier power-automate
**Note / Source:** Grouped enterprise automation tier from the live page.

### Presentations

#### Gamma + Presentations.ai
**Link:** https://gamma.app/
**Additional links:** https://gamma.app/ · https://presentations.ai/
**Description:** Gamma: prompt → beautiful presentation with AI. Auto-layout, themes, web embeds. Better aesthetics than most PowerPoint AI tools. Export to PPT. Presentations.ai: AI-first slide generator with smart templates and one-click redesign.
**Tags:** gamma AI slides export-PPT
**Note / Source:** Grouped entry preserved from live page.

### Image Generation

#### Kling AI + MagicLight AI
**Link:** https://klingai.com/
**Additional links:** https://klingai.com/
**Description:** Kling AI: Chinese video gen model — realistic motion, 5-10s clips. Strong competitor to Sora/Runway. MagicLight AI: AI image generation focused on lighting effects and photorealism. Both have free tiers.
**Tags:** video-gen kling magiclight free-tier
**Note / Source:** Grouped entry preserved from live page.

#### Krea AI + Gemini Imagen
**Link:** https://krea.ai/
**Additional links:** https://krea.ai/
**Description:** Krea AI: real-time AI canvas — draw a rough sketch and watch it generate live as you draw. Unique real-time inference mode. Gemini Nano Banana (Imagen): Google's image gen model inside Gemini — strong photorealism and text rendering in images.
**Tags:** krea real-time imagen sketch-to-image
**Note / Source:** Grouped entry preserved from live page.

### Knowledge Base

#### Notion
**Link:** https://notion.so/
**Description:** Docs + databases + wikis in one tool. Notion AI for Q&A over your own notes. Relational databases, kanban boards, calendar views. Free for personal use. Best for team knowledge management and project tracking.
**Tags:** databases wiki AI-Q&A kanban
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

#### Obsidian
**Link:** https://obsidian.md/
**Description:** Local Markdown notes with graph view showing connections between ideas. Files stored on your machine — no vendor lock-in. Plugin ecosystem (Dataview, Templater, Canvas). Ideal for building a personal PKM / second brain. Aligns with Sri's local-first philosophy.
**Tags:** local-first markdown graph-view PKM
**Note / Source:** From tool_stack.txt · Updated 01/02/2026

## AI Platforms & Tools

### AI Platform

#### Langflow
**Link:** https://langflow.org/
**Additional links:** https://langflow.org/ · https://github.com/langflow-ai/langflow
**Description:** Drag-and-drop canvas for building RAG and agent apps. Visual pipeline + code when needed. Exports as API or Python. Native integrations with every vector DB. Deploy as MCP server. 95K+ downloads/month. v1.9.1.
**Tags:** RAG agents MCP open-source 95K/mo-dl
**Note / Source:** Live page describes it as replacing Relevance AI.

#### Dify
**Link:** https://dify.ai/
**Additional links:** https://dify.ai/ · https://github.com/langgenius/dify
**Description:** Complete backend for building and shipping LLM apps — prompt management, RAG, agents, observability, workflow builder + API gateway. Self-hosted or cloud. Open source core.
**Tags:** LLMOps self-hosted observability RAG
**Note / Source:** Live page describes it as replacing Humanloop + LangSmith.

#### ComfyUI
**Link:** https://github.com/comfyanonymous/ComfyUI
**Description:** Most powerful OSS visual AI engine. Full control over Flux, SD3, WAN, HunyuanVideo. Image-to-video, inpainting, ControlNet. Massive node ecosystem. Custom model support. 100% local — no API cost.
**Tags:** Flux SD3 video-gen inpainting local
**Note / Source:** Live page describes it as an open alternative to Midjourney + Runway.

#### AnythingLLM
**Link:** https://anythingllm.com/
**Additional links:** https://anythingllm.com/ · https://github.com/Mintplex-Labs/anything-llm
**Description:** Chat with your docs, fully private. RAG on PDFs, Notion, Confluence, websites. Any LLM, any vector DB, any embedder. Agent mode for tool-calling. Desktop app for Mac/Windows/Linux.
**Tags:** private RAG local multi-doc agents
**Note / Source:** Already present in the previous master batch; this is the canonical page snapshot.

#### LibreChat
**Link:** https://librechat.ai/
**Additional links:** https://librechat.ai/ · https://github.com/danny-avila/LibreChat
**Description:** Every frontier model in one UI — Claude, GPT, Gemini, DeepSeek, Groq, Mistral. Bring your own API keys. Chat history search, conversation presets, plugins. Self-hosted, MIT license.
**Tags:** BYOK self-hosted multi-model MIT
**Note / Source:** Live page describes it as a unified alternative to multiple premium chat subscriptions.

#### Perplexica
**Link:** https://github.com/ItzCrazyKns/Perplexica
**Description:** Privacy-first AI search using SearXNG + any LLM. Focus modes: academic, YouTube, Reddit, writing. Self-hosted, no rate limits, no tracking. Cited sources in every response.
**Tags:** search citations privacy searxng
**Note / Source:** Already present in the previous master batch; this is the canonical page snapshot.

### Hidden Gem

#### ATXP Chat
**Link:** https://chat.atxp.ai/c/new
**Description:** Access all premium frontier AI models in one place — no individual subscriptions needed. URL: `chat.atxp.ai/c/new`. Spotted in '3 Hidden Internet Resources you won't believe' reel by @harshhhgautam.
**Tags:** free-access all-models hidden-gem
**Note / Source:** Source: @harshhhgautam + @givemetoools · 33.2K saves

### AI Platform

#### NVIDIA NIM / build.nvidia.com
**Link:** https://build.nvidia.com/
**Description:** Free API access to Llama, DeepSeek, Mistral, Qwen, Nemotron, Relighting, and more via NVIDIA NIM inference endpoints. No local GPU needed.
**Tags:** free-tier NIM inference API GPU
**Note / Source:** Source: @aimindscope. Preserve page wording but treat marketing claims as time-sensitive.

#### skills.sh
**Link:** https://skills.sh/
**Description:** Reusable capabilities for AI agents. `npx skills add <owner/repo>`. Works with Claude Code, Cursor, Windsurf. Skills Leaderboard: 583K+ all-time installs. Trending + Hot sections.
**Tags:** MCP skills agents npx 583K-installs
**Note / Source:** Source: @the_codingsloth

#### Agency Agents
**Link:** https://github.com/
**Description:** New open-source project: 120+ specialized AI 'employees' you can drop into Claude Code, Cursor, or any coding tool instantly. Each handles specific roles. From 'AI This Week in 60 Seconds' — ranked #2 that week.
**Tags:** agents agentic OSS 120+-roles
**Note / Source:** Live page links only to GitHub search; keep this as a discovery entry until a canonical repo is confirmed.

#### AutoResearch (Karpathy)
**Link:** https://github.com/karpathy/autoresearch
**Description:** Point at a training script, go to sleep, wake up with 100 completed ML experiments. Fixed 5-min time budget per run (~12 experiments/hour, ~100 overnight). Runs comparable experiments across model size, batch size, architecture. Andrej Karpathy open-sourced this.
**Tags:** ML-automation karpathy training experiments
**Note / Source:** Already present in the previous master batch; update rather than duplicate. Source: AI Weekly Digest #4.

#### Vercel AI Accelerator
**Link:** https://vercel.com/
**Description:** Vercel's AI program selecting 40 teams for 6 weeks. $6M in credits across Vercel, v0, AWS, and other AI platforms. Ran March 2 – April 16, 2026.
**Tags:** accelerator 6M-credits 40-teams
**Note / Source:** Source: @artificialintelligencecountry. This is a program/resource, not a software tool.

## Open Source Repos

### Security OSS

#### SecLists
**Link:** https://github.com/danielmiessler/SecLists
**Description:** The Pentester's Companion. Usernames, passwords, URLs, sensitive data patterns, fuzzing payloads, web shells, and more. Maintained by Daniel Miessler, Jason Haddix, Ignacio Portal, g0tmi1k. MIT License.
**Tags:** pentest wordlists payloads 3GiB MIT
**Note / Source:** Clone: `git clone --depth 1 https://github.com/danielmiessler/SecLists.git`

### ML OSS

#### train-llm-from-scratch
**Link:** https://github.com/FareedKhan-dev/train-llm-from-scratch
**Description:** Train a billion-parameter LLM on a single GPU. Implements Transformer from scratch using PyTorch, directly based on 'Attention Is All You Need.' Output: 13M parameter LLM trained on history dataset.
**Tags:** pytorch transformer from-scratch single-GPU
**Note / Source:** Source: @marc.kbf

### MCP Project

#### Mantis Hack
**Link:** https://github.com/deonmenezes/mantishack
**Description:** MCP-based automation project by @deon_tech — 'Instagram banned me for this.' Exact feature set intentionally cryptic in the reel. Comment 'MCP' on the original reel to get the full link sent. URL clearly visible in the screenshot.
**Tags:** MCP automation instagram
**Note / Source:** Source: @deon_tech · 1,403 saves

### OSINT + Data Intelligence

#### Osiris — OSS Palantir
**Link:** https://github.com/
**Description:** Someone dropped open-source Palantir on Reddit, named Osiris. The reel shows a full network/graph visualization interface with green node clusters — a complete OSINT + data intelligence platform.
**Tags:** OSINT graph-viz intelligence palantir-like
**Note / Source:** Page says to search GitHub for 'Osiris palantir' to find the latest fork; source: @aimindscope.

### Resource

#### FMHY — Free Media Heckyeah
**Link:** https://fmhy.net/
**Description:** The largest collection of free resources on the internet. Massive curated index of free tools, media, software, learning materials. Search with Ctrl+K.
**Tags:** free-resources mega-list tools 27K-saves
**Note / Source:** Source: @ariacodez — 27.4K saves

## ML / AI Research Papers

### Foundational

#### Attention Is All You Need
**Link:** https://arxiv.org/abs/1706.03762
**Description:** The Transformer architecture — foundation of all modern LLMs. Proposes attention-only architecture dispensing with recurrence and convolutions. 28.4 BLEU on WMT 2014 EN-DE. 41.8 BLEU on EN-FR in 3.5 days on 8 GPUs.
**Tags:** transformer attention NeurIPS-2017 foundational
**Note / Source:** Vaswani et al. · Google Brain · NeurIPS 2017 · arXiv:1706.03762

### Vision

#### Deep Residual Learning for Image Recognition
**Link:** https://arxiv.org/abs/1512.03385
**Description:** ResNets — skip connections (F(x)+x) solving the degradation problem. Won 1st on ImageNet detection, localization + COCO 2015. 152-layer network with fewer params than VGG. Identity mapping insight is the key contribution.
**Tags:** ResNet skip-connections ImageNet CVPR-2016
**Note / Source:** He et al. · Microsoft Research · CVPR 2016 · arXiv:1512.03385

### Theory

#### Understanding Deep Learning Requires Rethinking Generalization
**Link:** https://arxiv.org/abs/1611.03530
**Description:** Neural nets can perfectly memorize random labels — classical regularization explanations are insufficient. Challenges conventional wisdom. Explicit regularization may improve generalization but is not causally necessary. Deep result for ML theory.
**Tags:** generalization memorization theory ICLR-2017
**Note / Source:** Zhang et al. · Google Brain · ICLR 2017 · arXiv:1611.03530

### Efficiency

#### The Lottery Ticket Hypothesis
**Link:** https://arxiv.org/abs/1803.03635
**Description:** Dense networks contain sparse 'winning ticket' subnetworks. When trained from their original initialization, they match full network accuracy at 10-20% of parameters. Found via iterative magnitude pruning + weight rewind. Core to model compression research.
**Tags:** pruning sparse-networks compression ICLR-2019
**Note / Source:** Frankle & Carlin · MIT · ICLR 2019 · arXiv:1803.03635

## Security & Hacking

### Windows Tip

#### Windows 11 GodMode
**Link:** https://www.youtube.com/
**Description:** Create a folder named exactly: `GodMode.{ED7BA470-8E54-465E-825C-99712043E01C}` — Hit Enter. Opens a hidden/unified panel exposing many Windows settings in one place.
**Tags:** windows11 hidden-panel settings trick
**Note / Source:** By @zackshutt. The live Arsenal links to a YouTube source rather than a direct tutorial page.

### Networking

#### WPA3 Deauth Attack Context
**Link:** https://en.wikipedia.org/wiki/IEEE_802.11w-2009
**Description:** Classic WPA2 deauth attacks are dead on modern networks. WPA3 uses 802.11w Management Frame Protection — deauth frames are now authenticated, making spoofing impossible. Also: use Archwiki for Hyprland/Arch, not ChatGPT.
**Tags:** WPA3 802.11w deauth networking
**Note / Source:** Live page cites IEEE 802.11w via Wikipedia and includes a comment from @feynordinarymind.

### Tool

#### WUZEN Panel — Android APK Builder
**Link:** https://sidequesthk.com/
**Description:** Browser-based no-code tool to generate custom branded Android APKs: configure, upload logo, hit Build, download APK. Source code available.
**Tags:** android APK no-code browser
**Note / Source:** Source: @sidequesthk · 36.5K saves. Canonical product URL not present in the live card.

## Learning & Certifications

### Platform

#### IBM Quantum
**Link:** https://ibm.com/quantum
**Description:** Access the world's largest fleet of utility-scale quantum computers. Qiskit SDK for programming. Partners: Boeing, BasQ (Basque Quantum). Saved showing release notes, C API demo, HPC workflow. Free tier available for researchers.
**Tags:** quantum qiskit HPC free-tier
**Note / Source:** From the live page.

### Certification

#### Qualcomm Academy — Free AI Cert
**Link:** https://academy.qualcomm.com/
**Description:** Free AI Upskilling Certificate: Technical Foundations. Register, fill out form, receive materials within 3-5 minutes. Qualcomm-branded certificate on completion. No cost — just sign up.
**Tags:** free certificate qualcomm AI-fundamentals
**Note / Source:** From live page; course/certificate availability can change.

### Reference

#### Time Complexity Cheat Sheet
**Link:** https://bigocheatsheet.com/
**Description:** Reference for common Big-O patterns such as O(n), O(n²) nested loops, O(log n) halving, O(n log n) divide-and-conquer, plus recurrence examples.
**Tags:** big-O DSA interview reference
**Note / Source:** Source: @projectnest.dev · 29.4K saves. The live card contains a typo for Fibonacci complexity; this master keeps the reference clean rather than preserving the typo.

#### 8 LeetCode Patterns (80% of Problems)
**Link:** https://neetcode.io/
**Description:** Eight patterns that cover a large fraction of common LeetCode problems. Paired on the source with 'How to Solve ANY Coding Interview in 6 Steps' and coding-motivation content.
**Tags:** leetcode DSA patterns interview
**Note / Source:** Source: @fitandfearlessankit · 75.4K saves. Treat the '80%' claim as an informal social-media heuristic, not a measured academic statistic.

#### Database Iceberg
**Link:** https://db-engines.com/
**Description:** The complete database iceberg from PostgreSQL, MySQL, MongoDB, Redis, SQLite at the tip down to obscure deep-tier databases.
**Tags:** postgres mongo redis all-databases
**Note / Source:** Source: @lewismenelaws · 3.9K likes

## Productivity & Life Systems

### Framework

#### 6-Framework Productivity Cheat Sheet
**Link:** No public link listed on the live page
**Description:** Pomodoro: 25min work → 5min break ×4 → long break. 3/3/3 Method: 3hrs deep work + 3 × 25min tasks + 3 maintenance tasks. Eisenhower Matrix: Urgent+Important→Do; Not Urgent+Important→Schedule; Urgent+Not Important→Delegate; Neither→Eliminate. Eat the Frog: Hardest task first. Seinfeld Strategy: Mark calendar daily. Never miss 2 days in a row. Time Blocking: Group similar activities, add buffer blocks, stick to schedule.
**Tags:** pomodoro eisenhower time-blocking deep-work seinfeld
**Note / Source:** Source: @businessgrowthmentor · 26K likes · 28.2K saves

## Science, Patents & Research Concepts

### Patent

#### US Patent 10,786,570 — Ferritin Nanoparticles
**Link:** https://patents.google.com/patent/US10786570B2/en
**Description:** Real patent: 'Ferritin Nanoparticle Compositions and Methods to Modulate Cell Activity.' Uses RF waves to excite nanoparticles → localized temperature increase → triggers cellular response via temperature-sensitive channels. The live card explicitly notes that its actual use is therapeutic research, not remote control.
**Tags:** nanoparticles Rockefeller RF therapeutic
**Note / Source:** Friedman & Stanley · The Rockefeller University · Sep 29, 2020. Social-media framing on the source is described as conspiratorial.

#### US Patent 2022/0002159 — Graphene Oxide Cloud Seeding
**Link:** https://patents.google.com/patent/US20220002159A1/en
**Description:** '3D Reduced Graphene Oxide Composite for Ice Nucleation.' Filed by Linda Zou, Xiao Dhaib. Lowers temperature threshold for ice crystal formation — used in cloud seeding operations.
**Tags:** cloud-seeding graphene-oxide ice-nucleation geoengineering
**Note / Source:** Zou et al. · Khalifa University Abu Dhabi · Jan 6, 2022

#### Apple AirPods Biosignal Patent
**Link:** https://patents.google.com/patent/US20230225659A1/en
**Description:** 'Biosignal Sensing Device Using Dynamic Selection of Electrodes.' Electrode array on a non-planar surface + switching circuit selects optimal electrodes for biosignal sensing.
**Tags:** AirPods biosignals electrodes wearable
**Note / Source:** US 2023/0225659 A1 · Azemi et al. · Jul 20, 2023 · Apple Inc. App. 18/094,841

### Prompt Engineering

#### evolving.ai — Master Hyperrealistic Prompt
**Link:** https://evolving.ai/
**Description:** 500+ word prompt masterclass. Key directives include 9:16 vertical, phone mirror selfie, realistic skin texture, daylight, phone-camera realism, and strict negatives such as no AI glow, plastic skin, studio lighting or 3D.
**Tags:** prompt-engineering photorealistic image-gen 42K-saves
**Note / Source:** Source: @evolving.ai · 32.8K likes · 42.8K saves. The live card contains a detailed prompt excerpt; this master summarizes it rather than reproducing the full prompt.

## Entertainment & Random Saves

### Anime

#### Blade of the Guardians (Biao Ren)
**Link:** https://myanimelist.net/
**Description:** 2023 Chinese Donghua · Action/Historical/Martial Arts · 15 Episodes. Fluid fight choreography, ancient China bodyguard/assassin themes.
**Tags:** donghua martial-arts 15-eps
**Note / Source:** Day-66 recommendation from @animee_recon · 107K likes · 34.3K shares · 69.3K saves

### App

#### MoeWalls
**Link:** https://moewalls.com/
**Description:** Free animated/live anime desktop wallpapers. Includes wallpaper creator software. Library covers Gojo Satoru (JJK), Gojo Hollow Purple + thousands more.
**Tags:** wallpaper anime JJK live-wallpaper
**Note / Source:** Source: @SiteSniper-w1b — 'Powerful Websites You Should Know Part 422.'

### Personal

#### MBTI Result — INTP/INTJ
**Link:** https://www.16personalities.com/
**Description:** Assessment results shown in the original Arsenal page: Sensing 59% Intuition, Judging 53% Perceiving, Feeling 86% Thinking, Extrovert 73% Introvert. Strong T+I dominance → INTP or INTJ range.
**Tags:** INTJ INTP MBTI assessment
**Note / Source:** Personal assessment snapshot from the original Arsenal page; not a tool recommendation.

### Inspo

#### @gaurav's Viral Life Advice Thread
**Link:** https://x.com/
**Description:** Dense life advice list saved as reel: quit brainrot, unfollow trolls, read essays, maintain todo list, read old books, turn on DND, train without music, plan 15 mins, organise desk, read ancient scripts, act fast, find bread, eat clean, journal, learn to code, read poetry, create art, 'iterate violently.'
**Tags:** life-advice iterate-violently habits
**Note / Source:** Via @meows.snow on Reels. Source page links to @gaurav on X.

---

# RESEARCHED ADDITIONS

## Science / Patent

### Urban:EXPORT
**Subcategory / Type:** Geospatial / 3D Map Modelling
**Link:** https://urban-export.ildar.space/
**Description:** Browser-based urban 3D modelling platform that builds a 1×1 km model from a city/address/coordinates using buildings, roads and rail, terrain, contours, water/green areas and trees. It can use open LiDAR terrain data and export models/drawings to DXF, SketchUp DAE, Rhino 3DM, IFC, FBX, STL, SVG and raster formats.
**Tags:** lidar geospatial 3d urban mapping terrain satellite cad
**Note / Source:** Verified from the live Urban:EXPORT interface. Strong fit for geospatial/urban modelling and your lunar/DEM-oriented technical interests.

## My Tool Stack

### Skiper UI
**Subcategory / Type:** UI Component Library / Motion
**Link:** https://skiper-ui.com/
**Description:** A collection of 100+ polished, animated React components built for shadcn/ui. Components can be installed through the shadcn CLI or copied into a project, with a strong focus on scroll effects, carousels, micro-interactions, hover effects and high-polish landing-page UI.
**Tags:** react shadcn tailwind motion components ui frontend animation
**Note / Source:** Verified against the official site. Free components are available; premium collections use a one-time purchase model.

### Cursor Directory
**Subcategory / Type:** Cursor Rules / Plugins / Prompts
**Link:** https://cursor.directory/
**Description:** Community directory for Cursor plugins, rules, prompts and reusable configurations. Useful as a discovery layer for improving Cursor workflows rather than as a standalone coding environment.
**Tags:** cursor rules plugins prompts ai-coding developer-tools
**Note / Source:** Treat as a resource directory. Avoid duplicating individual rules/plugins as Arsenal entries unless they are independently valuable.

### Refero Styles
**Subcategory / Type:** Design Research / DESIGN.md
**Link:** https://styles.refero.design/
**Description:** AI-readable design-style library extracted from real product websites. Provides visual direction, colors, typography, spacing, components and DESIGN.md references that can be fed to Claude, Cursor, Codex, v0 and Lovable. Part of Refero's broader library of real product screens, flows and design research.
**Tags:** refero design design-md ui ux design-research cursor claude-code
**Note / Source:** High-value addition for the Arsenal's frontend/design workflow because it gives AI agents concrete visual references instead of generic design instructions.

### Zed
**Subcategory / Type:** IDE / AI Code Editor
**Link:** https://zed.dev/
**Description:** Fast, GPU-accelerated, Rust-based code editor with built-in agentic editing, parallel agent threads, external agents through Agent Client Protocol and MCP support. Can work with Claude Agent, Codex, OpenCode and multiple model providers.
**Tags:** zed ide rust ai-coding agents acp mcp editor
**Note / Source:** Worth adding separately from Cursor/Kiro/Claude Code because Zed is a distinct native editor + multi-agent environment.

### CSS Pro — 3D Buttons
**Subcategory / Type:** CSS Generator / UI Inspiration
**Link:** https://csspro.com/css-3d-buttons
**Description:** Curated collection of pure CSS and HTML 3D and skeuomorphic buttons with copyable implementations.
**Tags:** css buttons 3d skeuomorphic frontend ui
**Note / Source:** Useful as a reference/snippet source rather than a framework.

### CSS Bud — Glow Generator
**Subcategory / Type:** CSS Generator
**Link:** https://cssbud.com/css-generator/css-glow-generator/
**Description:** Interactive CSS glow generator for tuning horizontal offset, vertical offset, blur, spread, opacity and color, then copying generated box-shadow CSS.
**Tags:** css glow generator box-shadow effects frontend
**Note / Source:** Part of CSS Bud's broader CSS generator collection.

### CallToInspiration
**Subcategory / Type:** Design Inspiration / UI Patterns
**Link:** https://calltoinspiration.com/
**Description:** Design inspiration and web UI pattern resource for exploring ideas by page type, component or visual direction before building.
**Tags:** design inspiration ui ux patterns web-design
**Note / Source:** Best treated as an inspiration/reference library, not a component library.

### Fancy Border Radius
**Subcategory / Type:** CSS Generator
**Link:** https://9elements.github.io/fancy-border-radius/
**Description:** Visual eight-point border-radius generator that lets you manipulate shape geometry and copy the resulting CSS border-radius value.
**Tags:** css border-radius generator shapes frontend
**Note / Source:** Excellent for asymmetric/blob-style UI surfaces.

### CSS Grid Generator
**Subcategory / Type:** CSS Generator / Layout
**Link:** https://cssgridgenerator.io/
**Description:** Drag-and-drop CSS Grid generator for configuring columns, rows and gaps, positioning grid items and copying generated HTML and CSS.
**Tags:** css-grid css layout generator frontend responsive
**Note / Source:** Practical utility for rapid layout prototyping.

### Glassmorphism Generator
**Subcategory / Type:** CSS Generator / Visual Effects
**Link:** https://hype4.academy/tools/glassmorphism-generator
**Description:** Original Glassmorphism generator from Hype4.Academy for tuning blur, refraction and depth and copying the resulting CSS.
**Tags:** glassmorphism css blur backdrop-filter generator ui
**Note / Source:** The site identifies this as the original generator associated with the person who coined the Glassmorphism name.

### UI Layouts
**Subcategory / Type:** UI Components / Blocks
**Link:** https://www.ui-layouts.com/
**Description:** Copy-paste frontend resource with 100+ ready-to-use blocks plus components, effects, design tools and application/page sections.
**Tags:** ui layouts blocks components frontend tailwind
**Note / Source:** Useful as a page-structure and block discovery layer.

### Uiverse
**Subcategory / Type:** UI Component Library / Inspiration
**Link:** https://uiverse.io/
**Description:** Large community-built open-source UI element library with copyable HTML/CSS, Tailwind, React and Figma implementations, spanning buttons, loaders, cards, inputs, effects and more.
**Tags:** ui css tailwind react figma components inspiration
**Note / Source:** 7,450+ community UI elements were visible during the current audit; content is MIT licensed.

### CSS Loaders
**Subcategory / Type:** CSS Generator / Loaders
**Link:** https://css-loaders.com/dots-bars/
**Description:** Collection of 600+ single-element CSS loaders, including dots, bars and other loading patterns that can be copied into projects.
**Tags:** css loaders loading animation frontend copy-paste
**Note / Source:** Keep as a loader-specific reference separate from general component libraries.

### Loadership
**Subcategory / Type:** CSS Loader Generator
**Link:** https://www.loadership.com/
**Description:** CSS-only loader configurator for customizing and copying HTML/CSS or SVG loading animations without dependencies or login.
**Tags:** css loaders generator svg animation frontend
**Note / Source:** Open-source MIT project according to the site's About page.

### React Components
**Subcategory / Type:** React Component Directory
**Link:** https://reactcomponents.com/
**Description:** Directory/resource for discovering reusable React components and frontend building blocks.
**Tags:** react components directory frontend ui
**Note / Source:** Keep as a discovery directory rather than treating it as a framework.

### UI Colors
**Subcategory / Type:** Color Palette / Tailwind Generator
**Link:** https://uicolors.app/
**Description:** Visual Tailwind CSS color and shade generator for building custom palettes and generating utility-ready color scales.
**Tags:** colors tailwind palette generator design-system frontend
**Note / Source:** Useful companion to design-system and DESIGN.md workflows.

## Open Source

### Taste Skill
**Subcategory / Type:** Agent Skill / AI Design
**Link:** https://github.com/Leonxlnx/taste-skill
**Description:** Anti-slop design skill framework for AI coding agents. It provides portable skills for stronger layout, typography, spacing, motion and visual direction, plus image-generation/reference workflows. Designed for Claude Code, Codex, Cursor and other agentic coding environments.
**Tags:** claude-code codex cursor skills design frontend anti-slop ui
**Note / Source:** Use as the parent entry for the Taste Skill ecosystem; individual skills can be tracked separately where useful.

### Web Design Guidelines
**Subcategory / Type:** Agent Skill / UI Audit
**Link:** https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines
**Description:** Vercel Labs agent skill for reviewing web interfaces against Web Interface Guidelines. Useful for accessibility, interaction, typography, layout, semantic HTML, error states and general interface quality audits.
**Tags:** vercel web-design ui ux accessibility audit claude-code skill
**Note / Source:** Official Vercel Labs skill. Particularly useful as a verification pass after an AI coding agent generates UI.

### Awesome Design Skills
**Subcategory / Type:** Agent Skills / Design Systems
**Link:** https://github.com/bergside/awesome-design-skills
**Description:** Curated registry of design-system SKILL.md and DESIGN.md packages for agentic tools such as Claude Code, Cursor, Codex and Google Stitch. Skills encode visual style, typography, spacing, components, accessibility rules, do/don't guidance and quality gates.
**Tags:** design-skills design-system claude-code cursor codex stitch ui frontend
**Note / Source:** Registry rather than a single design system. Useful as a discovery layer for portable AI-readable design systems.

### Image to Code
**Subcategory / Type:** Agent Skill / Image-to-Frontend
**Link:** https://github.com/Leonxlnx/taste-skill/tree/main/skills/image-to-code
**Description:** Taste Skill image-to-code workflow for visually important web tasks. It emphasizes generating/analysing visual references and then implementing the resulting design faithfully as frontend code, with attention to typography, spacing, layout and visual quality.
**Tags:** image-to-code frontend ui screenshot claude-code codex cursor design
**Note / Source:** Grouped under the Taste Skill ecosystem. Do not confuse this with unrelated image-to-code skills; this entry specifically tracks the Taste Skill implementation.

### Playwright CLI
**Subcategory / Type:** Browser Automation / Agent Skill
**Link:** https://github.com/microsoft/playwright-cli
**Description:** Microsoft Playwright command-line interface designed for coding agents. Provides token-efficient browser automation, screenshots, snapshots, selectors, sessions, test generation and installable skills without loading a large MCP tool schema into model context.
**Tags:** playwright browser automation testing claude-code coding-agent cli e2e
**Note / Source:** High-priority addition because it complements Claude Code and other coding agents with browser verification and testing.

### Qlib
**Subcategory / Type:** Quant Finance / ML Research
**Link:** https://github.com/microsoft/qlib
**Description:** Microsoft's AI-oriented quantitative investment platform for research and production. Supports supervised learning, market dynamics modelling, reinforcement learning and automated R&D workflows, with datasets and tooling for quantitative research.
**Tags:** qlib quant finance machine-learning reinforcement-learning research trading
**Note / Source:** Especially relevant to the Arsenal because it bridges ML research, quantitative finance and production experimentation.

### Hermes Agent
**Subcategory / Type:** Autonomous Agent / Memory / Skills
**Link:** https://github.com/NousResearch/hermes-agent
**Description:** Self-improving AI agent runtime from Nous Research with a built-in learning loop, reusable skills, persistent memory, toolsets, messaging gateways and MCP integration. Designed to run locally, on VPS infrastructure or on remote compute.
**Tags:** hermes agent autonomous memory skills mcp nous-research open-source
**Note / Source:** Strong addition to the agent-runtime layer. It overlaps conceptually with other agent systems but is worth tracking independently.

### Awesome LLM Apps
**Subcategory / Type:** LLM Apps / Agents / RAG
**Link:** https://github.com/Shubhamsaboo/awesome-llm-apps
**Description:** Large curated collection of practical open-source LLM applications, agent skills, RAG systems and multi-agent projects. Useful as a build-pattern and reference repository rather than as a single runtime.
**Tags:** llm agents rag mcp multi-agent open-source examples apps
**Note / Source:** Use as a discovery/reference repository. Do not treat every project inside it as a separate Arsenal entry.

### Awesome Claude Code
**Subcategory / Type:** Claude Code Ecosystem / Skills / MCP
**Link:** https://github.com/hesreallyhim/awesome-claude-code
**Description:** Large curated ecosystem directory for Claude Code covering agent skills, plugins, MCP servers, hooks, slash commands, tooling, workflows, status lines and related developer resources.
**Tags:** claude-code skills plugins mcp hooks agents workflows anthropic
**Note / Source:** Use the hesreallyhim repository as the primary entry. Treat it as a meta-resource, not as a single tool.

### PilotDeck
**Subcategory / Type:** Agent OS / Productivity / Memory
**Link:** https://github.com/OpenBMB/PilotDeck
**Description:** Open-source, workspace-centric AI agent operating system from OpenBMB and collaborators. Combines agent runtime, model routing, memory, skills/plugins, workspace management and a web/desktop-oriented interface for general-purpose agent workflows.
**Tags:** pilotdeck agent-os agents memory workspace mcp openbmb productivity
**Note / Source:** Worth tracking as an agent operating-system layer, distinct from individual coding agents.

### React Haiku
**Subcategory / Type:** React Hooks / Utilities
**Link:** https://www.reacthaiku.dev/
**Description:** Lightweight React hooks and utilities package with 46 hooks and 9 utilities in a bundle under 7 KB.
**Tags:** react hooks utilities typescript frontend npm
**Note / Source:** Open-source developer utility library; useful complement to component libraries.

### React Bits
**Subcategory / Type:** React Components / Animation
**Link:** https://www.reactbits.dev/
**Description:** Large React component and animation library covering text effects, backgrounds, 3D/shaders, cursor effects, UI/cards, micro-interactions and application UI. The current site also exposes blocks, templates and AI-agent skills.
**Tags:** react components animation 3d shaders ui frontend ai-skills
**Note / Source:** High-priority frontend addition; overlaps with Skiper UI and Aceternity but has a particularly deep animation/visual-effects catalog.

### shadcn/ui
**Subcategory / Type:** React Component System / Code Distribution
**Link:** https://ui.shadcn.com/
**Description:** Open-code component system and distribution platform with accessible components, blocks, CLI, registries, theming and AI-oriented workflows. Components are added as source code to the project rather than consumed as an opaque package.
**Tags:** shadcn react tailwind components ui cli ai-ready design-system
**Note / Source:** Core foundational entry. Check the existing Arsenal before adding to avoid duplication.

### Justd
**Subcategory / Type:** React Component Library / Accessibility
**Link:** https://getjustd.com/
**Description:** Accessible React component library built on React Aria Components with Tailwind CSS, designed for copy-paste customization and modern accessible interfaces.
**Tags:** react react-aria tailwind accessibility components ui
**Note / Source:** Good alternative to shadcn-style workflows when accessibility primitives are a priority.

### Mantine
**Subcategory / Type:** React Component Library
**Link:** https://mantine.dev/
**Description:** Full-featured React component library with 120+ customizable accessible components and 70 hooks. Current Mantine documentation also provides LLM documentation, agent skills and an MCP server.
**Tags:** react components hooks accessibility mcp ai frontend
**Note / Source:** Particularly relevant to the Arsenal because its current workflow explicitly supports AI coding agents.

### Flowbite
**Subcategory / Type:** Tailwind UI Component Library
**Link:** https://flowbite.com/
**Description:** Tailwind CSS component ecosystem with interactive UI components, blocks, templates, Figma design system and React/Svelte integrations.
**Tags:** tailwind components react figma blocks ui frontend
**Note / Source:** Large mature ecosystem; current site documents Tailwind v4 support.

### BoxSlider / Phil Parsons Slider
**Subcategory / Type:** Slider / Carousel
**Link:** https://philparsons.co.uk/slider/
**Description:** Lightweight JavaScript slider library with React and Web Components guides, multiple transition styles and a programmatic API.
**Tags:** slider carousel react javascript animation frontend
**Note / Source:** The current project is branded BoxSlider; use this entry rather than calling it only 'Phil Parsons Slider'.

### Park UI
**Subcategory / Type:** Component Library / Design System
**Link:** https://park-ui.com/
**Description:** Component and design-system toolkit built with Ark UI and Panda CSS, supporting React and Solid and designed to be adapted into a project's own design system.
**Tags:** park-ui ark-ui panda-css react solid design-system components
**Note / Source:** Distinct architectural approach from shadcn: Ark UI primitives + Panda CSS.

### Splide
**Subcategory / Type:** Slider / Carousel Library
**Link:** https://splidejs.com/
**Description:** Lightweight, flexible and accessible TypeScript slider/carousel library with multiple slides, thumbnails, vertical mode, breakpoints, drag/swipe, lazy loading and extensions.
**Tags:** splide carousel slider typescript accessibility frontend
**Note / Source:** Use as the production library entry; BoxSlider is better kept as an alternate/reference implementation.

### Rosen Charts
**Subcategory / Type:** React Charts / Data Visualization
**Link:** https://rosencharts.com/
**Description:** Copy-pasteable React chart library designed for React Server Components, with customizable HTML/SVG charts, Tailwind and shadcn compatibility and D3 underneath.
**Tags:** react charts rsc shadcn tailwind d3 data-visualization
**Note / Source:** Particularly valuable for Next.js/RSC applications; supports server rendering while allowing client interactivity when needed.

### FlyonUI
**Subcategory / Type:** Tailwind UI Component Library
**Link:** https://flyonui.com/
**Description:** Tailwind CSS UI component library providing copyable components and interaction patterns for modern frontend projects.
**Tags:** flyonui tailwind components ui frontend
**Note / Source:** Useful alternative Tailwind component ecosystem; avoid duplicating components individually.

### Atropos
**Subcategory / Type:** 3D Parallax / Touch Interaction
**Link:** https://atroposjs.com/
**Description:** Touch-friendly 3D parallax hover-effects library for creating interactive cards and surfaces with depth and pointer/touch movement.
**Tags:** atropos 3d parallax hover touch animation frontend
**Note / Source:** Specialized visual interaction library, not a general modal library.

### Aceternity UI
**Subcategory / Type:** React / Tailwind UI Components
**Link:** https://ui.aceternity.com/
**Description:** React and Tailwind CSS component collection focused on highly visual, animated interface elements, effects and modern landing-page UI.
**Tags:** aceternity react tailwind components animation effects ui
**Note / Source:** High-overlap category with React Bits and Skiper UI, but worth retaining as a separate ecosystem.

### AnimMasterLib
**Subcategory / Type:** Animated UI Components
**Link:** https://animmasterlib.dev/
**Description:** Large collection of animation-focused UI components and frontend elements aimed at modern web products.
**Tags:** animation ui components frontend motion react
**Note / Source:** Track as an animation/component reference library. The current site advertises 300+ components.

## AI Platform

### Higgsfield
**Subcategory / Type:** Image & Video Generation / Creative Suite
**Link:** https://higgsfield.ai/
**Description:** AI-native creative suite spanning image, video and audio generation, editing, cinematic workflows, advertising, AI influencers, MCP integration and agentic creative tooling. Current platform includes Genjutsu for motion/world restyling and multiple video/image models.
**Tags:** image-generation video-generation creative-ai cinematic mcp ads image video
**Note / Source:** Verified against the live official platform. Strong addition to the Arsenal's existing Kling/Krea/ComfyUI image-generation cluster.

### Viblo
**Subcategory / Type:** Short-Form AI Video / Content Creation
**Link:** https://viblo.ai/
**Description:** Browser-based AI short-form content creation and editing platform. It can auto-clip footage, generate voiceovers and captions, create scripts/scenes, generate video and images, surface highlights and export content for YouTube Shorts, TikTok and Instagram Reels.
**Tags:** video shorts reels tiktok voiceover captions content editing
**Note / Source:** Verified from the official site. More workflow-oriented than Higgsfield: position it as an AI content production/editing tool.

### Gemini Notebook / NotebookLM
**Subcategory / Type:** Research Assistant / Document Intelligence
**Link:** https://notebooklm.google.com/
**Description:** Google's source-grounded research and learning notebook. Supports documents, PDFs, web URLs, YouTube URLs, text and other sources, with grounded Q&A, notes and Audio Overviews. Particularly useful for paper reading, literature synthesis and source-bound research.
**Tags:** notebooklm research papers rag documents audio-overviews google learning
**Note / Source:** Google's current product branding is moving toward Gemini Notebook, while notebooklm.google.com remains the familiar entry point. Track this as a product rename/update rather than a separate tool.

### MemPalace
**Subcategory / Type:** Local AI Memory / RAG / MCP
**Link:** https://github.com/MemPalace/mempalace
**Description:** Local-first AI memory system that stores conversation and project content verbatim, retrieves it semantically, structures knowledge into wings/rooms/drawers and exposes memory through MCP and agent skills. It is designed to keep data local unless the user opts into remote services.
**Tags:** memory rag mcp local-first embeddings chroma claude-code agents
**Note / Source:** Very high-value addition. It fills a real gap between your existing RAG tools and persistent agent memory.

## Learning

### AI Agents for Beginners
**Subcategory / Type:** AI Agents Course
**Link:** https://microsoft.github.io/ai-agents-for-beginners/
**Description:** Microsoft's practical course for learning AI agent fundamentals, agentic frameworks, design patterns, tool use, agentic RAG, trustworthy agents, planning, multi-agent systems and related concepts, with code examples.
**Tags:** agents learning microsoft agentic-rag multi-agent tool-use course
**Note / Source:** Strong structured learning resource; complements the Arsenal's agent tooling rather than competing with it.

---

# RESEARCH NOTE PRINCIPLES

## Overfit Deliberately Before You Do Anything Else
**Category:** Learning
**Subcategory:** ML Principle / Research Note
**Description:** Use deliberate overfitting as a diagnostic experiment to verify that the model, loss, data pipeline, optimization loop and implementation can actually learn the task before investing in regularization or generalization improvements.
**Tags:** machine-learning debugging overfitting training diagnostics
**Note:** Research-note style principle. Not verified as the title of a formal peer-reviewed paper.

## Your Baseline Should Embarrass You
**Category:** Learning
**Subcategory:** ML Principle / Research Note
**Description:** Establish a deliberately simple baseline and use it as an honest reference point. A weak baseline exposes how much improvement the proposed model or method actually contributes.
**Tags:** machine-learning baseline experimentation evaluation
**Note:** Research-note style principle. Not verified as the title of a formal paper.

## Loss Curves Are Diagnostic Tools, Not Progress Bars
**Category:** Learning
**Subcategory:** ML Principle / Research Note
**Description:** Interpret training and validation loss curves diagnostically: use their shape, divergence and dynamics to identify underfitting, overfitting, optimization problems, instability and data issues rather than treating a lower number as the entire definition of progress.
**Tags:** machine-learning loss-curves diagnostics training evaluation
**Note:** Research-note style principle. Not verified as the title of a formal paper.

## Data Augmentation Is Regularization — Use It Like One
**Category:** Learning
**Subcategory:** ML Principle / Research Note
**Description:** Treat augmentation as a regularization mechanism whose strength, distribution and interaction with the task should be tuned deliberately rather than added mechanically.
**Tags:** machine-learning data-augmentation regularization computer-vision generalization
**Note:** Research-note style principle. Not verified as the title of a formal paper.

## The Model You Can Explain Ships; The One You Can't Does Not
**Category:** Learning
**Subcategory:** ML Principle / Research Note
**Description:** A practical engineering principle emphasizing interpretability, observability and debuggability as part of production readiness—not merely model accuracy.
**Tags:** machine-learning interpretability explainability mlops production
**Note:** Research-note style principle. Not verified as the title of a formal paper.

---

# EXISTING / UPDATE-ONLY RECORDS

## Perplexica
- **Status:** ALREADY IN ARSENAL
- **Action:** Do not add a duplicate. Consider refreshing its description later if desired.
- **Current location:** AI Platforms & Tools
- **Current lines:** 582-591
- **Link:** https://github.com/ItzCrazyKns/Perplexica

## AnythingLLM
- **Status:** ALREADY IN ARSENAL
- **Action:** Do not add a duplicate. Consider refreshing its description later if desired.
- **Current location:** AI Platforms & Tools
- **Current lines:** 556-565
- **Link:** https://anythingllm.com/

## AutoResearch (Karpathy)
- **Status:** ALREADY IN ARSENAL
- **Action:** Do not add a duplicate. Refresh/update the existing entry rather than creating another.
- **Current location:** AI Platforms & Tools
- **Current lines:** 654-665
- **Link:** https://github.com/karpathy/autoresearch

---

# MASTER RULES

```text
- Do not duplicate records by normalized name or canonical URL.
- Preserve grouped records from the page unless the repository already normalizes them into child entries.
- Do not add individual components from large ecosystems such as React Bits, Uiverse, Aceternity UI, Flowbite or Skiper UI as separate Arsenal records unless explicitly requested.
- Perplexica, AnythingLLM and AutoResearch are already canonical records on the current page; update rather than duplicate.
- Run the project's existing build/lint/test commands after import.
- Verify category filters, search, tags, cards and URL links.
- Verify no existing page record disappears.
- Verify every researched addition remains present.
- Report exactly which repository files were modified.
```
