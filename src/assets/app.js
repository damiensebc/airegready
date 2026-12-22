import { classifyAiUseCase } from "./aiRiskEngine.mjs";

const fmtEur = (n) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Number(n) || 0);
const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function initRiskCalc(root) {
  const f = (k) => root.querySelector(`[data-field="${k}"]`);
  const set = (k, v) => { const el = root.querySelector(`[data-out="${k}"]`); if (el) el.textContent = v; };
  const domEl = f("domain"), turnEl = f("turnover"), smeEl = f("isSme"), manipEl = f("manip"), highEl = f("high"), transEl = f("trans");

  const render = () => {
    const r = classifyAiUseCase({
      domain: domEl?.value || "general",
      isSme: smeEl ? smeEl.checked : true,
      annualTurnoverEur: Number(turnEl?.value || 2000000),
      usesManipulationOrSocialScoring: Boolean(manipEl?.checked),
      impactsEmploymentCreditOrHealth: Boolean(highEl?.checked),
      generatesSyntheticOrChatsWithUsers: Boolean(transEl?.checked),
    });
    set("tierLabel", r.tier.label);
    set("deadline", r.tier.deadline);
    set("maxPenalty", fmtEur(r.maxPenaltyEur));
    set("fixedCap", fmtEur(r.fixedCapEur));
    set("pctCap", `${(r.tier.pctCap * 100).toFixed(0)}%`);
    set("ruleApplied", r.ruleApplied);
    const b = root.querySelector('[data-out="banner"]');
    if (b) {
      b.className = `mtd-banner tone-${r.tier.tone}`;
      b.innerHTML = `<div class="mtd-pill">${esc(r.tier.label)} &bull; ${esc(r.tier.deadline)}</div><p>${esc(r.tier.summary)}</p>`;
    }
  };
  [domEl, turnEl, smeEl, manipEl, highEl, transEl].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });
  render();
}

function initFilter() {
  const input = document.querySelector("[data-dir-search]");
  const cards = document.querySelectorAll("[data-dir-card]");
  const count = document.querySelector("[data-dir-count]");
  if (!input || !cards.length) return;
  const run = () => {
    const q = input.value.trim().toLowerCase();
    let n = 0;
    cards.forEach((c) => { const ok = !q || (c.dataset.search || "").toLowerCase().includes(q); c.classList.toggle("hidden", !ok); if (ok) n++; });
    if (count) count.textContent = `Showing ${n} of ${cards.length} AI use cases`;
  };
  input.addEventListener("input", run); run();
}

function initCopy() {
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const t = document.getElementById(btn.dataset.copyTarget);
      if (!t) return;
      try { await navigator.clipboard.writeText(t.textContent || ""); } catch {}
      const o = btn.textContent; btn.textContent = "Copied!"; setTimeout(() => { btn.textContent = o; }, 1400);
    });
  });
}

document.querySelectorAll("[data-ai-calc]").forEach(initRiskCalc);
initFilter();
initCopy();
