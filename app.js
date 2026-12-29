const SAMPLES = {
  exam: "URGENT!! Share to 5 groups before this gets deleted!! All semester exams across universities are officially cancelled tomorrow and everyone will be promoted with full marks. Forward fast so every student knows!",
  scam: "BREAKING: Your bank account will be blocked in 2 hours! Click http://bit.ly/free-kyc-update immediately and enter your OTP to claim Rs. 5,000 government cashback. Share with family now!",
  verified: "According to the official press release published on the Ministry portal, registration for the annual scholarship scheme remains open until 31 January 2027. Applicants should submit forms only on the official .gov.in website."
};

const RED_FLAG_RULES = [
  { pattern: /\b(urgent|breaking|immediately|right now|within \d+ hours?)\b/i, label: "Artificial Urgency", detail: "Tries to rush you into acting or forwarding before you stop to think." },
  { pattern: /\b(share to \d+|forward fast|before (it|this) gets deleted|share with family)\b/i, label: "Viral Forward Pressure", detail: "Classic chain-message tactic used to spread rumors quickly." },
  { pattern: /\b(bit\.ly|tinyurl|free-kyc|otp|password|click here)\b/i, label: "Phishing / Scam Signal", detail: "Requests sensitive info or uses shortened links instead of official domains." },
  { pattern: /\b(100%|guaranteed|everyone will|officially cancelled|free rs\.?)\b/i, label: "Too-Good-to-Be-True / Absolute Claim", detail: "Uses sweeping promises without citing a verifiable official notice." },
  { pattern: /!{2,}/, label: "Sensationalist Punctuation", detail: "Heavy use of exclamation marks is a common emotional trigger in misinformation." }
];

const URL_SHORTENERS = [
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "rb.gy", "cutt.ly", "shorturl.at"
];

const SUSPICIOUS_TLDS = [
  ".xyz", ".top", ".click", ".zip", ".link", ".tk", ".ml", ".ga", ".cf", ".gq", ".icu"
];

const TRUSTED_BRAND_KEYWORDS = ["sbi", "hdfc", "icici", "axis", "paytm", "phonepe", "gov", "nic", "ugc", "cbse", "uidai"];

const UI_LABELS = {
  en: {
    placeholder: "Paste a message, forward, or headline to verify...",
    analyze: "Verify Right Now",
    clear: "Clear",
    copy: "Copy Reply",
    copied: "Copied ✓",
    emptyHistory: "No checks yet. Paste a message above to get started.",
    noFlagsTitle: "No major red flags",
    noFlagsDetail: "No urgent chain-forward pressure, scam links, or extreme clickbait detected.",
    verdicts: {
      high: "Likely Credible",
      mid: "Needs Verification",
      low: "High Risk / Likely False"
    },
    summaries: {
      high: "No major manipulation tactics detected and the message references verifiable cues.",
      mid: "Mixed credibility signals found. Double-check the source before forwarding.",
      low: "Multiple rumor or scam patterns detected. Do not click links or forward this message."
    }
  },
  hi: {
    placeholder: "जांचने के लिए संदेश, फ़ॉरवर्ड या हेडलाइन पेस्ट करें...",
    analyze: "अभी जांचें",
    clear: "साफ़ करें",
    copy: "जवाब कॉपी करें",
    copied: "कॉपी हो गया ✓",
    emptyHistory: "अभी कोई जांच नहीं हुई है। शुरू करने के लिए ऊपर संदेश पेस्ट करें।",
    noFlagsTitle: "कोई बड़ा ख़तरा नहीं",
    noFlagsDetail: "कोई संदिग्ध लिंक, फ़ॉरवर्ड दबाव या सनसनीखेज़ दावा नहीं मिला।",
    verdicts: {
      high: "संभवतः विश्वसनीय",
      mid: "सत्यापन आवश्यक",
      low: "उच्च जोखिम / संभवतः फ़र्जी"
    },
    summaries: {
      high: "कोई बड़ा हेरफेर नहीं मिला और संदेश में सत्यापन योग्य संकेत हैं।",
      mid: "मिश्रित संकेत मिले हैं। आगे भेजने से पहले स्रोत जांचें।",
      low: "अफ़वाह या स्कैम के कई संकेत मिले हैं। लिंक न खोलें और फ़ॉरवर्ड न करें।"
    }
  },
  te: {
    placeholder: "తనిఖీ చేయడానికి సందేశం లేదా హెడ్‌లైన్ పేస్ట్ చేయండి...",
    analyze: "ఇప్పుడే తనిఖీ చేయండి",
    clear: "క్లియర్",
    copy: "సమాధానం కాపీ చేయండి",
    copied: "కాపీ అయింది ✓",
    emptyHistory: "ఇంకా తనిఖీలు లేవు. ప్రారంభించడానికి పైన సందేశం పేస్ట్ చేయండి.",
    noFlagsTitle: "పెద్ద ప్రమాద సంకేతాలు లేవు",
    noFlagsDetail: "అనుమానాస్పద లింక్‌లు, ఫార్వర్డ్ ఒత్తిడి లేదా క్లిక్‌బైట్ కనిపించలేదు.",
    verdicts: {
      high: "నమ్మదగినది కావచ్చు",
      mid: "ధృవీకరణ అవసరం",
      low: "అధిక ప్రమాదం / తప్పుడు కావచ్చు"
    },
    summaries: {
      high: "ప్రధాన తారుమారు సంకేతాలు లేవు మరియు ధృవీకరించదగిన సూచనలు ఉన్నాయి.",
      mid: "మిశ్రమ సంకేతాలు కనిపించాయి. ఫార్వర్డ్ చేసే ముందు మూలాన్ని తనిఖీ చేయండి.",
      low: "పుకారు లేదా స్కామ్ నమూనాలు కనిపించాయి. లింక్‌లు తాకవద్దు, ఫార్వర్డ్ చేయవద్దు."
    }
  }
};

function analyzeUrls(text) {
  const urlRegex = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
  const matches = text.match(urlRegex) || [];
  const findings = [];
  let penalty = 0;

  matches.forEach((raw) => {
    const cleaned = raw.replace(/[.,!?;:)]+$/, "");
    let hostname = cleaned.toLowerCase();
    try {
      const parsed = new URL(cleaned.startsWith("http") ? cleaned : `https://${cleaned}`);
      hostname = parsed.hostname.toLowerCase();
    } catch {
      // Fallback to raw substring if URL constructor fails
    }

    if (URL_SHORTENERS.some((s) => hostname === s || hostname.endsWith("." + s))) {
      penalty += 15;
      findings.push({
        label: "Shortened Link Detected",
        detail: `${cleaned} hides its real destination domain.`
      });
    }

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
      penalty += 25;
      findings.push({
        label: "IP-Address URL",
        detail: `${cleaned} uses a raw IP address instead of a verified domain.`
      });
    }

    if (SUSPICIOUS_TLDS.some((tld) => hostname.endsWith(tld))) {
      penalty += 15;
      findings.push({
        label: "High-Risk Domain Extension",
        detail: `${hostname} uses a domain extension frequently abused for phishing.`
      });
    }

    const isOfficialGov = hostname.endsWith(".gov.in") || hostname.endsWith(".nic.in");
    if (!isOfficialGov) {
      const matchedBrand = TRUSTED_BRAND_KEYWORDS.find((kw) => hostname.includes(kw));
      if (matchedBrand && hostname.includes("-")) {
        penalty += 20;
        findings.push({
          label: "Possible Spoofed Domain",
          detail: `${hostname} mimics "${matchedBrand}" with extra hyphens—verify manually.`
        });
      }
    }

    if (cleaned.toLowerCase().startsWith("http://")) {
      penalty += 8;
      findings.push({
        label: "Unencrypted HTTP Link",
        detail: `${cleaned} does not use HTTPS.`
      });
    }
  });

  return { urls: matches, penalty: Math.min(penalty, 40), findings };
}

async function analyzeWithGemini(text, apiKey, lang) {
  const langName = lang === "hi" ? "Hindi" : lang === "te" ? "Telugu" : "English";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = `Analyze this message for misinformation, phishing, scams, or manipulation tactics.
Respond in ${langName}.
Return ONLY valid JSON with this exact shape:
{
  "score": number (0 to 100, where 100 is highly credible and 0 is definite scam/hoax),
  "verdict": "Likely Credible" | "Needs Verification" | "High Risk / Likely False",
  "summary": "One concise sentence explaining why.",
  "flags": [{ "label": "Short title", "detail": "One-sentence explanation" }]
}

Message:
"""${text}"""`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" }
    })
  });

  if (!res.ok) throw new Error(`Gemini API HTTP ${res.status}`);
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return JSON.parse(raw);
}

const langSelect = document.getElementById("langSelect");
const messageInput = document.getElementById("messageInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const clearBtn = document.getElementById("clearBtn");
const loadingState = document.getElementById("loadingState");
const resultsSection = document.getElementById("resultsSection");
const scoreRing = document.getElementById("scoreRing");
const scoreValue = document.getElementById("scoreValue");
const verdictBadge = document.getElementById("verdictBadge");
const summaryTitle = document.getElementById("summaryTitle");
const summaryText = document.getElementById("summaryText");
const claimsList = document.getElementById("claimsList");
const flagsList = document.getElementById("flagsList");
const copyCardBtn = document.getElementById("copyCardBtn");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const apiKeyInput = document.getElementById("geminiApiKey");

let lastReport = null;

function getLang() {
  return UI_LABELS[langSelect?.value] ? langSelect.value : "en";
}

function applyLanguage() {
  const t = UI_LABELS[getLang()];
  if (messageInput) messageInput.placeholder = t.placeholder;
  if (analyzeBtn) analyzeBtn.textContent = t.analyze;
  if (clearBtn) clearBtn.textContent = t.clear;
  if (copyCardBtn && copyCardBtn.dataset.state !== "copied") {
    copyCardBtn.textContent = t.copy;
  }
  renderHistory();
  if (lastReport) renderReport(lastReport);
}

function extractClaims(text) {
  const sentences = text
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 15);

  return (sentences.length ? sentences : [text.trim()]).slice(0, 4).map(sentence => {
    const hasOfficial = /\b(official|press release|ministry|\.gov\.in|portal|according to)\b/i.test(sentence);
    const hasScam = /\b(otp|bit\.ly|blocked|cashback|cancelled|deleted|share to)\b/i.test(sentence);
    const hasHype = /\b(urgent|breaking|guaranteed|everyone|100%|forward)\b/i.test(sentence);

    if (hasScam) {
      return { text: sentence, status: "Misleading", cls: "tag-misleading", reason: "Contains high-risk rumor or scam phrasing without a verifiable primary source." };
    }
    if (hasHype) {
      return { text: sentence, status: "Unverified", cls: "tag-unverified", reason: "Makes a sweeping or urgent claim. Cross-check with an official announcement before sharing." };
    }
    if (hasOfficial) {
      return { text: sentence, status: "Verified", cls: "tag-verified", reason: "References an official source or specific verifiable date/domain." };
    }
    return { text: sentence, status: "Needs Context", cls: "tag-context", reason: "Plausible statement, but lacks a direct link or source attribution in the message." };
  });
}

function getScoreMeta(score) {
  const t = UI_LABELS[getLang()];
  if (score >= 75) {
    return { verdict: t.verdicts.high, badgeCls: "high", ringColor: "#22c55e", summary: t.summaries.high };
  }
  if (score <= 40) {
    return { verdict: t.verdicts.low, badgeCls: "low", ringColor: "#ef4444", summary: t.summaries.low };
  }
  return { verdict: t.verdicts.mid, badgeCls: "mid", ringColor: "#eab308", summary: t.summaries.mid };
}

function analyzeMessage(text) {
  const ruleFlags = RED_FLAG_RULES.filter(rule => rule.pattern.test(text));
  const urlCheck = analyzeUrls(text);
  const flags = [...ruleFlags, ...urlCheck.findings];
  const claims = extractClaims(text);
  const hasOfficial = /\b(official|press release|ministry|\.gov\.in|according to)\b/i.test(text);

  let score = 72;
  score -= ruleFlags.length * 16;
  score -= urlCheck.penalty;
  if (hasOfficial) score += 18;
  score = Math.max(8, Math.min(95, score));

  const meta = getScoreMeta(score);
  return {
    text,
    score,
    verdict: meta.verdict,
    badgeCls: meta.badgeCls,
    ringColor: meta.ringColor,
    summary: meta.summary,
    flags,
    claims,
    engine: "Local Rules + URL Inspector",
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
}

function renderReport(report) {
  const t = UI_LABELS[getLang()];
  const isAi = String(report.engine || "").startsWith("Gemini AI");
  const verdict = isAi ? report.verdict : (t.verdicts[report.badgeCls] || report.verdict);
  const summary = isAi ? report.summary : (t.summaries[report.badgeCls] || report.summary);

  lastReport = report;
  scoreValue.textContent = report.score;
  scoreRing.style.borderColor = report.ringColor;
  verdictBadge.textContent = verdict;
  verdictBadge.className = `badge ${report.badgeCls}`;
  summaryTitle.textContent = `${verdict} (${report.score}/100)`;
  summaryText.textContent = `${summary} [${report.engine || "Local Rules"}]`;

  claimsList.innerHTML = report.claims.map(c => `
    <div class="claim-item">
      <div class="claim-top"><strong>Claim</strong><span class="claim-tag ${c.cls}">${c.status}</span></div>
      <div>${escapeHtml(c.text)}</div>
      <p>${c.reason}</p>
    </div>
  `).join("");

  flagsList.innerHTML = report.flags.length === 0
    ? `<div class="flag-item"><strong>${t.noFlagsTitle}</strong><p>${t.noFlagsDetail}</p></div>`
    : report.flags.map(f => `<div class="flag-item"><strong>⚠ ${escapeHtml(f.label)}</strong><p>${escapeHtml(f.detail)}</p></div>`).join("");

  resultsSection.classList.remove("hidden");
}

function saveHistory(report) {
  const existing = JSON.parse(localStorage.getItem("pulseverify_history") || "[]");
  const updated = [report, ...existing.filter(i => i.text !== report.text)].slice(0, 6);
  localStorage.setItem("pulseverify_history", JSON.stringify(updated));
  renderHistory();
}

function renderHistory() {
  const t = UI_LABELS[getLang()];
  const items = JSON.parse(localStorage.getItem("pulseverify_history") || "[]");
  if (!items.length) {
    historyList.innerHTML = `<p class="muted">${t.emptyHistory}</p>`;
    return;
  }
  historyList.innerHTML = items.map((item, idx) => `
    <div class="history-item" data-idx="${idx}">
      <div class="history-snippet">${escapeHtml(item.text)}</div>
      <span class="badge ${item.badgeCls}">${item.score}/100</span>
    </div>
  `).join("");

  document.querySelectorAll(".history-item").forEach(el => {
    el.addEventListener("click", () => {
      const idx = Number(el.dataset.idx);
      messageInput.value = items[idx].text;
      renderReport(items[idx]);
    });
  });
}

function escapeHtml(str) {
  const amp = String.fromCharCode(38);
  const lt = String.fromCharCode(60);
  const gt = String.fromCharCode(62);
  const quot = String.fromCharCode(34);
  const apos = String.fromCharCode(39);
  return String(str)
    .split(amp).join(amp + "amp;")
    .split(lt).join(amp + "lt;")
    .split(gt).join(amp + "gt;")
    .split(quot).join(amp + "quot;")
    .split(apos).join(amp + "#39;");
}

document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    messageInput.value = SAMPLES[chip.dataset.sample];
  });
});

analyzeBtn.addEventListener("click", async () => {
  const text = messageInput.value.trim();
  if (!text) return;
  resultsSection.classList.add("hidden");
  loadingState.classList.remove("hidden");

  const baseReport = analyzeMessage(text);
  const apiKey = (apiKeyInput?.value || localStorage.getItem("pulseverify_gemini_key") || "").trim();

  let finalReport = baseReport;
  if (apiKey) {
    localStorage.setItem("pulseverify_gemini_key", apiKey);
    try {
      const ai = await analyzeWithGemini(text, apiKey, getLang());
      const aiScore = Math.max(0, Math.min(100, Number(ai.score ?? baseReport.score)));
      const meta = getScoreMeta(aiScore);
      const mergedFlags = [...baseReport.flags, ...(Array.isArray(ai.flags) ? ai.flags : [])];
      finalReport = {
        ...baseReport,
        score: aiScore,
        verdict: ai.verdict || meta.verdict,
        badgeCls: meta.badgeCls,
        ringColor: meta.ringColor,
        summary: ai.summary || meta.summary,
        flags: mergedFlags,
        engine: "Gemini AI + Local Rules"
      };
    } catch (err) {
      console.warn("Gemini AI fallback to local rules:", err);
      finalReport = { ...baseReport, engine: "Local Rules (AI fallback)" };
    }
  }

  loadingState.classList.add("hidden");
  renderReport(finalReport);
  saveHistory(finalReport);
});

clearBtn.addEventListener("click", () => {
  messageInput.value = "";
  resultsSection.classList.add("hidden");
});

copyCardBtn.addEventListener("click", async () => {
  if (!lastReport) return;
  const t = UI_LABELS[getLang()];
  const msg = `PulseVerify Check: ${lastReport.verdict} (${lastReport.score}/100)\n${lastReport.summary}\nRed flags found: ${lastReport.flags.length ? lastReport.flags.map(f => f.label).join(", ") : "None"}`;
  await navigator.clipboard.writeText(msg);
  copyCardBtn.dataset.state = "copied";
  copyCardBtn.textContent = t.copied;
  setTimeout(() => {
    delete copyCardBtn.dataset.state;
    copyCardBtn.textContent = UI_LABELS[getLang()].copy;
  }, 1500);
});

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem("pulseverify_history");
  renderHistory();
});

langSelect?.addEventListener("change", applyLanguage);
applyLanguage();
