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

let lastReport = null;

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
      return {
        text: sentence,
        status: "Misleading",
        cls: "tag-misleading",
        reason: "Contains high-risk rumor or scam phrasing without a verifiable primary source."
      };
    }
    if (hasHype) {
      return {
        text: sentence,
        status: "Unverified",
        cls: "tag-unverified",
        reason: "Makes a sweeping or urgent claim. Cross-check with an official announcement before sharing."
      };
    }
    if (hasOfficial) {
      return {
        text: sentence,
        status: "Verified",
        cls: "tag-verified",
        reason: "References an official source or specific verifiable date/domain."
      };
    }
    return {
      text: sentence,
      status: "Needs Context",
      cls: "tag-context",
      reason: "Plausible statement, but lacks a direct link or source attribution in the message."
    };
  });
}

function analyzeMessage(text) {
  const flags = RED_FLAG_RULES.filter(rule => rule.pattern.test(text));
  const claims = extractClaims(text);
  const hasOfficial = /\b(official|press release|ministry|\.gov\.in|according to)\b/i.test(text);

  let score = 72;
  score -= flags.length * 16;
  if (hasOfficial) score += 18;
  score = Math.max(8, Math.min(95, score));

  let verdict = "Needs Verification";
  let badgeCls = "mid";
  let ringColor = "#eab308";
  let summary = "Mixed credibility signals found. Double-check the source before forwarding.";

  if (score >= 75) {
    verdict = "Likely Credible";
    badgeCls = "high";
    ringColor = "#22c55e";
    summary = "No major manipulation tactics detected and the message references verifiable cues.";
  } else if (score <= 40) {
    verdict = "High Risk / Likely False";
    badgeCls = "low";
    ringColor = "#ef4444";
    summary = "Multiple rumor or scam patterns detected. Do not click links or forward this message.";
  }

  return { text, score, verdict, badgeCls, ringColor, summary, flags, claims, timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
}

function renderReport(report) {
  lastReport = report;
  scoreValue.textContent = report.score;
  scoreRing.style.borderColor = report.ringColor;
  verdictBadge.textContent = report.verdict;
  verdictBadge.className = `badge ${report.badgeCls}`;
  summaryTitle.textContent = `${report.verdict} (${report.score}/100)`;
  summaryText.textContent = report.summary;

  claimsList.innerHTML = report.claims.map(c => `
    <div class="claim-item">
      <div class="claim-top">
        <strong>Claim</strong>
        <span class="claim-tag ${c.cls}">${c.status}</span>
      </div>
      <div>${escapeHtml(c.text)}</div>
      <p>${c.reason}</p>
    </div>
  `).join("");

  if (report.flags.length === 0) {
    flagsList.innerHTML = `<div class="flag-item"><strong>No major red flags</strong><p>No urgent chain-forward pressure, scam links, or extreme clickbait detected.</p></div>`;
  } else {
    flagsList.innerHTML = report.flags.map(f => `
      <div class="flag-item">
        <strong>⚠ ${f.label}</strong>
        <p>${f.detail}</p>
      </div>
    `).join("");
  }

  resultsSection.classList.remove("hidden");
}

function saveHistory(report) {
  const existing = JSON.parse(localStorage.getItem("pulseverify_history") || "[]");
  const updated = [report, ...existing.filter(i => i.text !== report.text)].slice(0, 6);
  localStorage.setItem("pulseverify_history", JSON.stringify(updated));
  renderHistory();
}

function renderHistory() {
  const items = JSON.parse(localStorage.getItem("pulseverify_history") || "[]");
  if (!items.length) {
    historyList.innerHTML = `<p class="muted">No checks yet. Paste a message above to get started.</p>`;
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
  return str.replace(/[&<>"']/g, m => ({ "&": "&", "<": "<", ">": ">", '"': """, "'": "'" }[m]));
}

document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    messageInput.value = SAMPLES[chip.dataset.sample];
  });
});

analyzeBtn.addEventListener("click", () => {
  const text = messageInput.value.trim();
  if (!text) return;
  resultsSection.classList.add("hidden");
  loadingState.classList.remove("hidden");

  setTimeout(() => {
    loadingState.classList.add("hidden");
    const report = analyzeMessage(text);
    renderReport(report);
    saveHistory(report);
  }, 550);
});

clearBtn.addEventListener("click", () => {
  messageInput.value = "";
  resultsSection.classList.add("hidden");
});

copyCardBtn.addEventListener("click", async () => {
  if (!lastReport) return;
  const msg = `PulseVerify Check: ${lastReport.verdict} (${lastReport.score}/100)\n${lastReport.summary}\nRed flags found: ${lastReport.flags.length ? lastReport.flags.map(f => f.label).join(", ") : "None"}`;
  await navigator.clipboard.writeText(msg);
  copyCardBtn.textContent = "Copied ✓";
  setTimeout(() => (copyCardBtn.textContent = "Copy WhatsApp Reply"), 1500);
});

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem("pulseverify_history");
  renderHistory();
});

renderHistory();
