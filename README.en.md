<a id="readme-top"></a>

<div align="center">

<a href="https://claudexxb.online">
  <img src="public/icon-192.png" width="84" height="84" alt="CoreForge Logo" />
</a>

# CoreForge · Open Source (coreforge-oss)

**Practice past papers, review mistakes, and connect your notes in one local workspace.**

<sub>MIT licensed · No login · Reads and writes Obsidian Markdown · Practice offline without API keys</sub>

<br />
<br />

<p>
  <a href="https://claudexxb.online"><img src="https://img.shields.io/badge/⚡_Try_Online-claudexxb.online-0071E3?style=for-the-badge" alt="Try Online" /></a>
  <a href="https://github.com/qts2218346424-cyber/coreforge-oss/releases/latest"><img src="https://img.shields.io/badge/⬇_Download_Desktop-Releases-10B981?style=for-the-badge" alt="Download Desktop" /></a>
  <a href="#-30-second-quick-start"><img src="https://img.shields.io/badge/🚀_Quick_Start-v2.1.0-1D1D1F?style=for-the-badge" alt="Quick Start v2.1.0" /></a>
</p>

<p>
  <a href="https://github.com/qts2218346424-cyber/coreforge-oss/stargazers"><img src="https://img.shields.io/github/stars/qts2218346424-cyber/coreforge-oss?style=flat-square&color=F59E0B&label=Stars" alt="GitHub Stars" /></a>
  <a href="https://github.com/qts2218346424-cyber/coreforge-oss/releases/latest"><img src="https://img.shields.io/github/v/release/qts2218346424-cyber/coreforge-oss?style=flat-square&color=1D1D1F&label=Release" alt="Latest Release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-6366F1?style=flat-square" alt="MIT License" /></a>
  <a href="https://github.com/qts2218346424-cyber/coreforge-oss/actions/workflows/ci.yml"><img src="https://github.com/qts2218346424-cyber/coreforge-oss/actions/workflows/ci.yml/badge.svg?style=flat-square" alt="CI Check" /></a>
  <a href="#-30-second-quick-start"><img src="https://img.shields.io/badge/Node.js-%3E%3D24-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js >= 24" /></a>
  <a href="#-30-second-quick-start"><img src="https://img.shields.io/badge/Docker-Self--Hosted-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker Self-Hosted" /></a>
</p>

<p>
  <a href="README.md">简体中文</a> · <strong>English</strong>
  &nbsp;|&nbsp;
  <a href="#-why-coreforge">Why CoreForge</a> ·
  <a href="#-visual-tour">Visual Tour</a> ·
  <a href="#-five-pioneering-architecture-paradigms">Paradigms</a> ·
  <a href="#-30-second-quick-start">Quick Start</a> ·
  <a href="#-roadmap">Roadmap</a> ·
  <a href="#-faq">FAQ</a> · <a href="docs/README.md">Repository map</a>
</p>

<br />

<a href="docs/media/coreforge_flagship_demo.mp4">
  <img src="docs/media/cover_flagship_16x9.png" width="100%" alt="CoreForge Flagship Demo Cover" />
</a>

<sub>📺 <a href="docs/media/coreforge_flagship_demo.mp4"><b>Watch the full demo (5:02)</b></a> · The video also shows features from the hosted edition.</sub>

</div>

<br />

> [!TIP]
> **Which edition should I use?** Choose this repository for local Obsidian notes and offline practice. For structured courses, account-based workspaces, or multi-step Jarvis tasks, try the separately maintained [web edition](https://claudexxb.online).

> [!NOTE]
> **Windows installer available:** [Download CoreForge-Setup-2.1.0.exe](https://github.com/qts2218346424-cyber/coreforge-oss/releases/download/v2.1.0/CoreForge-Setup-2.1.0.exe) · [Release notes](https://github.com/qts2218346424-cyber/coreforge-oss/releases/tag/v2.1.0). The installer matches the release tag. For later changes, run `main` from source or build the Docker image from that checkout.

## Recent updates · 2026-12-29

- **`v2.1.0`**: Find weak topics in the dashboard and knowledge graph. Check your reasoning in four labs covering Taylor expansions, polar coordinates, eigenvalues, and solids of revolution. Review and memory summaries now preserve formula boundaries when shortening text.
- **On `main` since the release**: Simplified local model settings and reorganized the [documentation](docs/README.md) and [content tools](scripts/README.md). The repository is now [coreforge-oss](https://github.com/qts2218346424-cyber/coreforge-oss). Check your remote URL if you have an older clone.

### New controls at a glance

These features landed **after** the Windows `v2.1.0` release. To try them now, follow the [quick start](#-30-second-quick-start) to run or build from `main`.

| Page | How to use it |
| --- | --- |
| [Study plan](src/pages/StudyPlan.tsx) | Copy the daily checklist as Markdown and paste it into an Obsidian daily note. |
| [Practice and mock exams](src/pages/Quiz.tsx) | `M` toggles a bookmark, `G` opens the scratchpad, and `H` opens the question navigator. Copy a question with its options, or hide the timer digits until the final five minutes. |
| [Bookmarks](src/features/quiz/components/BookmarkedQuestionsHubView.tsx) | Filter the list, then shuffle it for practice or export the results as Markdown. |
| [Notes](src/pages/Editor.tsx) | Check text length and estimated reading time, copy the full note, or export a `.md` file. Expand or collapse the entire file tree. Use `Esc` to clear search or close the AI edit result. |
| [Focus timer](src/pages/Pomodoro.tsx) | `Space` starts or pauses, `R` resets, `1 / 2 / 3` selects focus, short break, or long break, and `M` toggles sound. The tab title shows the time. |
| [Study music](src/pages/Music.tsx) | `Space` plays or pauses, `← / P` goes back, `→ / N` skips ahead, and `M` toggles mute. The tab title shows the current track. |
| [Interview practice](src/pages/Retest.tsx) | Draw a random question from the filtered list, prioritizing other questions you have yet to master. Copy your generated English self-introduction in one click. |

**Editor shortcuts:** Hold `Ctrl + Shift` (`⌘ + Shift` on Mac) and press `T` for a checkbox, `D` for a timestamp, or `C` for a code block. In Markdown source mode, the code block wraps the selected text. Some browsers reserve these shortcuts.

---

## 🎯 Why CoreForge?

Finish a paper, record why you missed a question in a local note, link it to a study guide, and revisit it in the review queue. Start in the Study Center with a guide or a missed question.

<table>
  <tr>
    <td align="center" width="25%">
      <h3>37 English papers</h3>
      <sub>20 English I · 17 English II</sub>
    </td>
    <td align="center" width="25%">
      <h3>29 Labs</h3>
      <sub>Includes four interactive math labs</sub>
    </td>
    <td align="center" width="25%">
      <h3>84 Papers / 2,328 Qs</h3>
      <sub>Math &amp; CS408 · 78 past papers + 6 mocks</sub>
    </td>
    <td align="center" width="25%">
      <h3>L1–L5 + 6 Roles</h3>
      <sub>Bi-Temporal Memory · Rollback Coach</sub>
    </td>
  </tr>
</table>

| Dimension | Commercial Study Apps | Anki / Flashcards | Vanilla Obsidian + Plugins | **CoreForge (Local-First OSS)** |
| :--- | :---: | :---: | :---: | :--- |
| **Data Ownership & Login** | ❌ Cloud silos, login wall | ⚠️ Closed SQLite DB | ✅ Local `.md` | ✅ **100% local `.md` + SQLite, zero login** |
| **AI Memory & Cost** | ❌ Paywalls, stateless chat | ❌ No native AI loop | ⚠️ Fragile plugin setup | ✅ **L1–L5 + CLI / LM Studio / BYO API / Zero-AI core** |
| **CS408 / Math Intuition** | ❌ Static text / videos | ❌ Needs plugins | ❌ External sites needed | ✅ **29 labs, including four math labs** |
| **Practice & Review Loop** | ⚠️ Disconnected silos | ⚠️ High card friction | ❌ No native scheduler | ✅ **Vector scratchpad + 5 alerts + SM-2 + flow graph** |
| **Customization Depth** | ❌ Fixed UI | ⚠️ Card templates only | ⚠️ Plugin conflicts | ✅ **12 module toggles · `AGENTS.md` · live SM-2 & CSS** |

---

## 📸 Visual Tour

### 1. 🔬 29 interactive labs, including four math labs

- **Learn by manipulating systems**: Covers AVL four-rotation, KMP automata, Cache mapping, two-level paging, PV semaphores, TCP congestion control, and IEEE 754 with 4 optical themes and 3 viewport presets.
- **4 rebuilt math exam-trap sandboxes**: Taylor cancellation warnings, polar bound sweeping with missing-`r` error comparison, draggable eigenvalue magnetic snapping, and disc-vs-shell selection quizzes.
- **Zero-CDN single-file spec**: Runs smoothly completely offline with touch/scroll bleed locks.

<p align="center">
  <img src="docs/screenshots/oss_05_study_lab.png" width="100%" alt="CoreForge Optical Bench AVL Tree Four-Rotation Lab" />
</p>

### 2. 🧠 L1–L5 Cognitive Memory × 6-Role Team × Study Center

- **Memory that evolves with mastery**: Bridges working, session, episodic, bi-temporal semantic, and profile layers — automatically promoting `weak_point → mastered` on successful re-tests.
- **Evidence-closed Bayesian coaching**: Coordinates head coach, Math, CS408, English, Politics tutors, and analyst; emits total-hours-conserved plan proposals with atomic apply and lossless rollback.
- **Proactive Study Center (bell icon)**: 5 local Beijing-day reminders plus last 24 task outcomes, tool budgets, and `AbortSignal` cancellation.

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/oss_01_dashboard.png" width="100%" alt="CoreForge Command Hub Cockpit" />
      <p align="center"><sub><b>Command Cockpit</b> · 5-step daily loop & Study Center bell</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/oss_07_ai_chat.png" width="100%" alt="CoreForge Multi-Engine AI Tutors Workbench" />
      <p align="center"><sub><b>Multi-Engine AI Tutors</b> · CLI bridges / API · streaming vision</sub></p>
    </td>
  </tr>
</table>

### 3. 🎯 Past papers, mock exams, scratchpad, and knowledge graph

- **[Math and CS408 papers](src/data/examPapers/index.ts)**: 40 Math I, 20 Math II, and 18 CS408 past papers, plus 6 Math I mock exams. These 84 papers contain 2,328 questions. English papers are counted separately.
- **Unbounded vector scratchpad**: Annotate straight over stems with palm/scroll locks, permanent favorites, and `1/3/7/15`-day SM-2 re-tests.
- **Flow mastery graph & first-aid cabin**: 240° readiness gauge, Bezier arcs, outer mastery rings, and Red / Yellow / Green concept triage linked straight to drills and labs.

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/oss_06_knowledge_graph.png" width="100%" alt="CoreForge Mastery Heatmap Knowledge Graph" />
      <p align="center"><sub><b>Mastery Heatmap Graph</b> · Weak-spot triage & first-aid jump</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/oss_04_quiz_center.png" width="100%" alt="Math and CS408 exam center" />
      <p align="center"><sub><b>Exam center</b> · Filter Math and CS408 papers by year and type</sub></p>
    </td>
  </tr>
</table>

### 4. 📖 Intensive English Reading × History Geo-Timeline Map

- **37 English past papers + 10 curated articles**: Bilingual alignment, long-sentence probes, click-to-lookup SM-2 vocabulary queues, and calibrated handwritten essay OCR grading.
- **Modern Chinese History geo-map**: Links **237 events (1839–2026) and 81 geographic coordinates** alongside 66 deep-dive WikiLink guides.

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/oss_08_english_reading.png" width="100%" alt="CoreForge Intensive English Reading" />
      <p align="center"><sub><b>Intensive English Reading</b> · Sentence probes & vocab sync</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/app_07_politics_map.png" width="100%" alt="CoreForge Modern Chinese History Interactive Map" />
      <p align="center"><sub><b>History Geo-Map</b> · 237 events & 81 linked coordinates</sub></p>
    </td>
  </tr>
</table>

<details>
<summary>🎬 <strong>Expand more screens (8-scene walkthrough GIF · Dark Ember theme · Lossless Obsidian editor · Full MP4)</strong></summary>

<br />

<div align="center">
  <img src="docs/media/demo.gif" width="92%" alt="CoreForge Local-First 8-Scene Walkthrough GIF" />
  <p><sub>📺 <a href="docs/media/demo.mp4"><b>Watch / Download 1280×720 Local Walkthrough Video (docs/media/demo.mp4)</b></a></sub></p>
</div>

<br />

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/oss_03_editor.png" width="100%" alt="Lossless Obsidian Bi-Directional Editor" />
      <p align="center"><sub><b>Lossless Obsidian Editor</b> · Intraword underscores & KaTeX</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/app_10_dark_dashboard.png" width="100%" alt="CoreForge Dark Ember Theme Dashboard" />
      <p align="center"><sub><b>Four Visual Themes</b> · Default / Eyecare / Dark Ember / Minimal</sub></p>
    </td>
  </tr>
</table>

</details>

---

## 🧬 Five Pioneering Architecture Paradigms

Rather than wrapping static question banks with chat, **CoreForge** explores an auditable, vendor-neutral blueprint for local-first intelligent tutoring:

| Paradigm | Problem Solved | Auditable Source |
| :--- | :--- | :--- |
| **1. L1–L5 Bi-Temporal Cognitive Memory** | Separates past mistakes from mastered topics via automatic `weak_point → mastered` transitions in SQLite and Markdown. | [memory.ts](server/agent-core/memory.ts) · [memory-consolidation.ts](server/services/memory-consolidation.ts) |
| **2. Rollback-Safe Bayesian Evolution (HITL)** | Scores strategies against real submissions & SM-2 retention, proposing hours-conserved plans with one-click rollback. | [evolution.ts](server/agent-core/evolution.ts) · [cognitive.ts](server/routes/cognitive.ts) |
| **3. Zero-Lock-In Four-Tier Agent Runtime** | Gracefully falls back across `CLI bridges → LM Studio → BYO APIs → offline rules`, backed by an isolated SQLite worker and tool budgets. | [runtime.ts](server/agent-core/runtime.ts) · [center-worker.ts](server/db/center-worker.ts) |
| **4. Exam-Trap Single-File Lab Spec** | Zero-CDN interactive simulations with Taylor cancellation alerts, missing-`r` polar comparisons, eigenvalue snapping, and self-checks. | [coursewares/](src/data/coursewares/) · [coursewareThemePatch.ts](src/utils/coursewareThemePatch.ts) |
| **5. Open-File Sovereignty & Lossless Round-Trip** | Standard `.md` storage with intraword underscore protection, LaTeX auto-repair, and math-boundary-safe truncation. | [markdownRichCodec.ts](src/utils/markdownRichCodec.ts) · [mathSanitizer.ts](src/utils/mathSanitizer.ts) |

<sub><b>Extractable building blocks:</b> <code>learning-memory-core</code> · <code>hitl-bayesian-coach</code> · <code>local-agent-runtime</code> · <code>exam-trap-lab-spec</code></sub>

```mermaid
flowchart TB
    subgraph CORE["CoreForge Local-First Core (Obsidian Vault + SQLite Worker)"]
        direction LR
        V["Obsidian .md<br/>chokidar live sync"] <--> W["Lossless Workspace<br/>KaTeX / 29 Labs / 84 Papers"]
        W --> M["L1–L5 Memory<br/>& 6-Role Team"]
        M --> E["Bayesian Proposals<br/>Hours-Conserved · Rollback"]
    end
    subgraph AI["Four-Tier Zero-Lock-In Fallback Engine"]
        direction LR
        T1["Tier 1 · Local CLI<br/>Claude Code / Codex / Antigravity"] --> T2["Tier 2 · Local Server<br/>LM Studio"]
        T2 --> T3["Tier 3 · BYO API<br/>DeepSeek / OpenAI / Anthropic"]
        T3 --> T4["Tier 4 · Offline Core<br/>Exams / Labs / 5 Alerts"]
    end
    CORE <--> AI
```

> [!IMPORTANT]
> **Privacy note:** Question banks, mistake reviews, labs, notes, and all 5 Study Center reminders work **100% offline** with no model. **Running a client locally does not guarantee offline inference** — third-party CLIs and remote APIs may transmit prompts and note excerpts under their own billing and privacy policies.

---

## 🚀 30-Second Quick Start

#### Option 1 · ⚡ Instant Online Preview

Open [**https://claudexxb.online**](https://claudexxb.online) for a one-second guest preview with zero local setup (hosted platform source is privately maintained).

#### Option 2 · 💻 Run from Source (`Node.js >= 24` · `main` branch)

```bash
git clone https://github.com/qts2218346424-cyber/coreforge-oss.git && cd coreforge-oss
npm ci
node -e "const fs=require('node:fs'); if(!fs.existsSync('server/config.json')) fs.copyFileSync('server/config.example.json','server/config.json')"
npm run dev:all
```

Open [http://localhost:5173](http://localhost:5173) (API on `:3001`, health probe `/api/health`). Set `vaultPath` in `server/config.json` to an existing folder (start with an empty folder for your first trial).

#### Option 3 · 🐳 Docker Self-Hosted

```bash
git clone https://github.com/qts2218346424-cyber/coreforge-oss.git && cd coreforge-oss
docker compose up -d --build
```

Open [http://localhost:3001](http://localhost:3001). `./data` maps to `/data` and `./vault` maps to `/data/vault` (verify Vault path in Settings matches `/data/vault`); bind `127.0.0.1:3001:3001` for local-only use.

#### Option 4 · 🪟 Windows Desktop Installer

Under **Assets** on the [v2.1.0 release page](https://github.com/qts2218346424-cyber/coreforge-oss/releases/tag/v2.1.0), choose `CoreForge-Setup-2.1.0.exe`. You do not need the `.blockmap` file. Before upgrading, close the app and back up your vault, database, and configuration. [Windows helper scripts](scripts/windows/)

<details>
<summary>🔧 <strong>Expand developer commands & 7 live Developer Hub toggles</strong></summary>

<br />

```bash
npm run test:cognitive  # five-layer memory, 6-role team, self-evolution loop & HTTP tests
npm run test:runtime    # Agent Runtime lifecycle, admission, reminders & SQLite worker
npm run test:server     # full server suite (security, round-trip, runtime & cognitive)
npm run build:all       # frontend, server.mjs & center-worker.mjs
npm run pack            # package Windows installer (release/*.exe)
```

Inside **Settings → Developer & Customization**, all 7 dimensions apply live without restarting:

| Dimension | Live Options |
| :--- | :--- |
| **Default AI Engine & Timeout** | Provider channel, custom model ID, reasoning effort, timeout (`15s`–`600s`), including `LM Studio` or custom gateways |
| **12 Workspace Module Toggles** | Show/hide CS408, Math, English, Politics, Graph, Flashcards, Pomodoro, Companion, etc. |
| **Obsidian Paths & Sync Rules** | Flashcard/AI/attachment directories, `chokidar` ignore patterns, Frontmatter, and `wiki/log.md` toggles |
| **Global Rules Injection** | Attach a Vault rules file (e.g. `AGENTS.md`) plus global System Prompt extensions |
| **SM-2 & Mistake Intervals** | Daily card caps, initial Ease Factor (EF), and re-test intervals (default `1,3,7,15`) |
| **Host, CORS & Live CSS** | `127.0.0.1` / `0.0.0.0` binding, port, CORS allowlist, and live CSS overrides |
| **Config Export & Snapshots** | Sanitized sharing profile / migration bundle export, secret-safe import, and local backups |

</details>

---

## 🧭 Roadmap

- [x] **v1.8.x** — 29 Optical Bench labs, unbounded vector scratchpad, essay OCR grading, Developer Hub & lossless Markdown round-trip
- [x] **v2.0.0** — L1–L5 cognitive memory, 6-role collaboration, rollback-safe Bayesian loop, Agent Runtime & Study Center
- [x] **v2.1.0** — Dashboard updates, four interactive math labs, formula rendering fixes, and a [Windows installer](https://github.com/qts2218346424-cyber/coreforge-oss/releases/tag/v2.1.0)
- [ ] **Desktop** — Expand the macOS and Linux build guides
- [ ] **Community Bank** — Grow university-specific past papers, errata reviews, and new CS408 / Math trap labs
- [ ] **Modular Packages** — Gradually extract `learning-memory-core` and `hitl-bayesian-coach` into standalone packages

---

## ❓ FAQ

<details>
<summary><strong>1. Is CoreForge really free forever with no login wall?</strong></summary>
The open-source edition uses the MIT license. Local guides, labs, practice, reminders, flashcards, and notes require no account. Third-party model providers may charge for usage.
</details>

<details>
<summary><strong>2. Can I use it without any cloud API keys?</strong></summary>
Yes. Guides, labs, practice, review queues, reminders, and notes work locally. For AI tutoring, connect a local CLI, LM Studio, or your own API provider.
</details>

<details>
<summary><strong>3. Will connecting my existing Obsidian Vault mess up my notes?</strong></summary>
No. CommonMark intraword-underscore preservation (e.g. <code>max_size_t</code>), Frontmatter guards, and configurable subpaths/ignore globs protect your layout. Still keep regular backups before first sync.
</details>

<details>
<summary><strong>4. Does it support macOS, Linux, or phones & tablets?</strong></summary>
macOS and Linux users can run via Docker or Node.js 24 source. Mobile and tablet learners can either open <a href="https://claudexxb.online">claudexxb.online</a> or connect over LAN / Cloudflare Tunnel (<code>npm run remote</code>) as a PWA. Use login-free mode on trusted networks only.
</details>

<details>
<summary><strong>5. What about data privacy and copyright boundaries?</strong></summary>
Notes, mistakes, flashcards, and cognitive memory stay strictly on your local disk and SQLite unless you explicitly invoke an external CLI or API provider. Third-party workbook tracking stores only index metadata. Please report any errata or rights concerns via Issues.
</details>

---

## 📚 Documentation

| Document | Summary |
| :--- | :--- |
| [cognitive-architecture.md](docs/architecture/cognitive-architecture.md) | L1–L5 cognitive memory, 6-role team, and rollback-safe Bayesian evolution |
| [agent-runtime.md](docs/architecture/agent-runtime.md) | Agent Runtime lifecycle, tool budgets, reminder rules & SQLite worker |
| [FEATURES.md](docs/guides/FEATURES.md) | Full feature map and 29 interactive labs *(Chinese)* |
| [DEPLOYMENT.md](docs/guides/DEPLOYMENT.md) | LM Studio / local CLI bridge setup, LAN QR & PWA *(Chinese)* |
| [ANDROID_GUIDE.md](docs/guides/ANDROID_GUIDE.md) | Mobile adaptation & Capacitor APK build guide *(Chinese)* |
| [OPEN_SOURCE_ARCHITECTURE.md](docs/architecture/OPEN_SOURCE_ARCHITECTURE.md) | Architecture guide · plus [CHANGELOG.md](CHANGELOG.md) & [CONTRIBUTING.md](CONTRIBUTING.md) |

---

## 🤝 Contributing & Community

- ✍️ **Question Errata & Exam Packs:** [Open an errata issue](https://github.com/qts2218346424-cyber/coreforge-oss/issues/new?template=question_errata.md)
- 💬 **Discussions & Feedback:** [GitHub Discussions](https://github.com/qts2218346424-cyber/coreforge-oss/discussions) · [Bug Reports & Ideas](https://github.com/qts2218346424-cyber/coreforge-oss/issues)
- 🛠️ **Pull Requests:** Check [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines and local checks

<div align="center">

<br />

<a href="https://github.com/qts2218346424-cyber/coreforge-oss/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=qts2218346424-cyber/coreforge-oss" alt="Contributors" />
</a>

<br />
<br />

<a href="https://star-history.com/#qts2218346424-cyber/coreforge-oss&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=qts2218346424-cyber/coreforge-oss&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=qts2218346424-cyber/coreforge-oss&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=qts2218346424-cyber/coreforge-oss&type=Date" width="100%" />
  </picture>
</a>

<br />
<br />

### If CoreForge helps your exam prep, CS self-study, or local-first AI workflow, consider giving it a ⭐ Star!

<p>
  <a href="https://claudexxb.online">Try claudexxb.online</a> ·
  <a href="https://github.com/qts2218346424-cyber/coreforge-oss/releases/latest">Releases</a> ·
  <a href="https://github.com/qts2218346424-cyber/coreforge-oss/issues">Issues</a> ·
  <a href="#readme-top">⬆ Back to top</a>
</p>

<sub>Licensed under the <a href="LICENSE">MIT License</a> · Built for local-first ownership, visual intuition, and cognitive evolution.</sub>

</div>
