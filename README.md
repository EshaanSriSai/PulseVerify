# PulseVerify – Real-Time Claim & Rumor Checker

Built for **OpenVerse '26** by **Team Z (Sunkara Eshaan Sri Sai)**.

- **Live Prototype:** https://eshaansrisai.github.io/PulseVerify/
- **Repository:** https://github.com/EshaanSriSai/PulseVerify
- **Presentation (PPT):** https://drive.google.com/file/d/1JPLUhV7u6Xfws6zCCoDCzJuRBLyBLaMp/view?usp=sharing

## What It Does

Paste any WhatsApp forward, exam alert, bank text, OTP SMS, or viral headline to get:

- **Zero-placeholder standby state (`-- / 100`)** on load—the radar and **Final Declaration** only populate after user interaction or sample selection
- **Two-column Midnight Obsidian UI** (`#050807`) with emerald (`#10b981`) and amber (`#f59e0b`) accents, `Space Grotesk` + `Inter` typography, and a dynamic right-hand **Live Analysis Preview / Final Declaration** arc gauge
- **Full multilingual UI (i18n)** supporting **English**, **हिन्दी (Hindi)**, and **తెలుగు (Telugu)** with saved language preference
- **0–100 Trust Score & rule-based breakdown** (base 72 with urgency, phishing, and hype penalties plus official-source bonuses)
- **Single-pass inline message highlighting** for red flags, official cues, and verification codes (preventing broken HTML or nested tag leakage)
- **Claim-by-claim breakdown** (*Verified*, *Misleading*, *Unverified*, *Needs Context*, *OTP / Auth SMS*)
- **Multilingual OTP & safety guard** detecting English and Tamil verification codes with do-not-share warnings
- **One-click Verdict Card PNG export** rendered client-side via HTML5 Canvas, plus a copyable reply summary
- **Privacy-first local history** stored in the browser (`localStorage`) with no login or backend database

## 🛠️ Built With

1. **HTML5 & Canvas API** (for Verdict PNG export)
2. **CSS3** (responsive dark-glass UI, SVG trust gauges)
3. **Vanilla JavaScript** (regex-based scoring engine, i18n, `localStorage`)
## Presentation Deck
A 10-slide **OpenVerse '26 Round 2** deck matching the Midnight Obsidian theme is available above (with clickable links on the closing slide).

## Run Locally
Open `index.html` in any modern browser—no build step, server, or external dependencies required.

⚠️ Disclaimer
PulseVerify uses client-side heuristic and pattern-based analysis to help users spot common misinformation and scam cues quickly. Always double-check critical announcements (exam schedules, banking alerts, health advice) against official .gov.in portals or verified primary sources.
