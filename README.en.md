# press-cards

[中文](README.md) | **English**

> Turn an article or foreign-press piece into a series of reading-guide cards (1080×1440 PNG) for WeChat, official accounts, or Xiaohongshu. An editorial-grade pipeline for coding agents: verify the source → extract the mainline → lay out and render → visual acceptance.

## What it is

Not a "summarizer" — a card pipeline with editorial discipline. The primary goal: make the reader feel that *someone read the piece carefully and sorted out what matters* — not a summary with generic trivia or English lessons bolted on.

- **Verify before designing**: takes full text from screenshots / links / PDFs, builds a fact sheet first (original title, source, author, date, where each key number and quote appears), and keeps **facts / author's claims / editor's additions** strictly separated
- **Mainline first**: rebuilds the argument skeleton by article type (news event / commentary / methodology / profile / politics); each card advances one question; coherent copy before page count — never drop causal links to hit a card count or pad facts to fill pages
- **Editor companionship**: picks out what matters, bridges the transitions, closes with what to remember; no fake intimacy, no empty sign-offs
- **Four content modes**: Chinese guide (default) / selected vocabulary & expressions / selected bilingual quotes / full bilingual close-reading (only on explicit request)
- **Seven styles**: `editorial` / `noir` / `economist` / `ink` / `zen` / `terminal` / `mono` — all share one HTML class contract; switching style = swapping CSS, never restructuring
- **Rendering with overflow precheck**: Node 22 + headless Edge screenshots, one JSON verdict per card (`PASS` / `FAIL` / `ERROR`), overflow reported in pixels before you fix; exit code 0 only when everything passes
- **Mandatory visual acceptance**: an independent reviewer reads the PNGs (subagent, or a declared self-check), content acceptance before aesthetics, plus a ~360px-wide phone-readability recheck

## Pipeline

```mermaid
flowchart TB
    IN["Input: article (screenshot / link / PDF)"] --> V["Fetch full text and verify<br/>Fact sheet: title / source / author / date / where numbers & quotes live"]

    V --> MODE{"Content mode"}
    MODE --> M1["Chinese guide (default)"]
    MODE --> M2["Selected vocabulary & expressions"]
    MODE --> M3["Selected bilingual quotes"]
    MODE --> M4["Full bilingual close-reading (explicit request only)"]
    M1 & M2 & M3 & M4 --> OUTLINE["Content reading + per-card outline<br/>Rebuild mainline by type: event / commentary / method / profile / politics"]

    OUTLINE --> STYLE{"Design read → pick one of seven styles<br/>editorial / noir / economist / ink / zen / terminal / mono"}
    STYLE --> HTML["Layout: HTML + cards.css<br/>shared class contract · body ≥36px · density discipline"]

    HTML --> RENDER{"Render + overflow precheck<br/>Node 22 + headless Edge"}
    RENDER -- "FAIL (overflow)" --> FIX["Trim / split cards / tighten spacing<br/>(never shrink fonts)"] --> RENDER
    RENDER -- "all PASS" --> JUDGE{"Visual acceptance (mandatory)<br/>fact consistency · mainline · 360px phone readability"}

    JUDGE -- "fail" --> FIX2["Fix failed cards only → re-render only those → re-check only those"] --> JUDGE
    JUDGE -- "all pass" --> OUT["Deliver: folder + one-line note per card<br/>+ single-card re-render command"]
```

## Install

### Prerequisites

- Node 22+ and Microsoft Edge (the renderer auto-detects common Edge locations; set `PRESS_CARDS_EDGE` for a custom install)
- **No npm dependencies, no Python**; fetching articles uses whatever web-reading / image-reading tools the host agent already has

### Steps

Option 1 — skills installer:

```bash
npx skills add royal-byte/press-cards
```

Option 2 — git clone:

```bash
# Into your agent's skills directory (works across ZCode / Claude Code / etc.)
git clone https://github.com/royal-byte/press-cards.git ~/.agents/skills/press-cards
# For Claude Code specifically, clone into ~/.claude/skills/press-cards
```

Run the self-test once to confirm the render chain works:

```bash
node ~/.agents/skills/press-cards/scripts/selftest.mjs
```

## Usage

Once installed, just ask your agent, e.g.:

- "Turn this article https://… into a card series, economist style, Chinese guide mode"
- "Re-do this issue in noir style, keep the selected-vocabulary mode"

Render commands you can run directly (also what you use after hand-editing a card):

```bash
node "<skill dir>/scripts/new-cards.mjs" "./cards-<slug>" editorial 10   # scaffold: CSS + skeletons + caption stub
node "<skill dir>/scripts/render-cards.mjs" "<cards dir>"        # render all (with lint)
node "<skill dir>/scripts/render-cards.mjs" "<cards dir>" 3 5    # re-render cards 3 and 5 only
node "<skill dir>/scripts/render-cards.mjs" "<cards dir>" --changed --sheet --thumb  # stale only + contact sheet + 360px thumbs
node "<skill dir>/scripts/selftest.mjs"                          # renderer self-test
```

- `templates/` ships the seven `cards.css` files with the mobile-readability overrides already merged, plus `templates/skeletons/` (cover / table / quote / ending)
- The renderer prints one JSON line per card (`file / verdict / issues / image`, plus a `lint` array when it has findings); any failure exits 1, and overflow reports which block overflowed by how many pixels
- Lint covers straight quotes in Chinese text, repeated middle dots, duplicate or mismatched page numbers, numbered kickers, font-size floors, wrapped captions, and orphan last lines; it only reports unless you pass `--strict`
- The browser runs in an isolated temp profile that is cleaned up afterwards — it never touches your own browser session; in a restricted sandbox set `PRESS_CARDS_FLAGS="--no-sandbox --single-process"`

## Design discipline (full details in SKILL.md)

- Facts / claims / editor's inference are kept apart; editor-crafted pull-quotes are labeled as paraphrase, never attributed to people as if quoted
- Body text never below 36px — overflow is solved by trimming or splitting cards, never by shrinking fonts; per-card height is budgeted while writing the copy
- Anti-template rules: kickers carry column words without numbering, page numbers appear only in the footer, at most one "·" per line, no marketing buzzwords
- Conversions must show the original figure, formula and assumptions; unverifiable additions are dropped or marked as unverified

Deep docs: [references/styles.md](references/styles.md) (style tokens and phone-readability overrides), [references/bilingual.md](references/bilingual.md) (density budgets and correspondence rules for bilingual modes)

## License

[MIT](LICENSE)
