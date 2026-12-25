/**
 * AIRegReady — Interactive 10-Question EU AI Act Diagnostic Audit & Print-Ready PDF Generator.
 * Runs 100% locally in the browser (£0 server cost, zero data uploaded).
 */

const QUESTIONS = [
  {
    id: "q1_prohibited",
    label: "Article 5 Prohibited Practices Screen",
    article: "Art. 5 / Art. 99(3)",
    prompt: "Have you verified none of your AI tools perform social scoring, subliminal manipulation, untargeted facial scraping, or workplace/school emotion recognition?",
    weight: 15,
    critical: true,
    remediation: "Immediately screen all internal & vendor AI workflows against Article 5 prohibited practices and pause any matching deployment until reviewed by qualified EU counsel.",
  },
  {
    id: "q2_annex3",
    label: "Annex III High-Risk Classification",
    article: "Art. 6 / Annex III",
    prompt: "Have you formally checked whether any tool qualifies as High-Risk (HR/CV screening, credit/insurance scoring, education grading, biometrics, safety)?",
    weight: 12,
    critical: true,
    remediation: "Map every AI tool against Annex III categories before the 2 December 2027 compliance deadline to avoid €15M / 3% turnover penalties.",
  },
  {
    id: "q3_inventory",
    label: "Central AI System Inventory Register",
    article: "Art. 4 / Governance",
    prompt: "Do you maintain a single up-to-date AI System Register listing model name, vendor, owner, EU reach, and data processed?",
    weight: 10,
    critical: false,
    remediation: "Create a structured AI Inventory (.xlsx) logging shadow AI tools, SaaS copilots, and customer-facing models with named business owners.",
  },
  {
    id: "q4_literacy",
    label: "Staff AI Literacy Training (In Force)",
    article: "Article 4",
    prompt: "Have staff using or overseeing AI systems received documented AI literacy training covering risks, bias, and safe prompting?",
    weight: 10,
    critical: false,
    remediation: "Roll out a short mandatory AI Literacy & Acceptable Use Policy acknowledgment — Article 4 obligations are already in force.",
  },
  {
    id: "q5_art50_chatbot",
    label: "Article 50 User Interaction Disclosure",
    article: "Article 50(1)",
    prompt: "If you run chatbots, voice AI, or automated support, do end users clearly see a notice that they are interacting with an AI system?",
    weight: 10,
    critical: false,
    remediation: "Add explicit pre-chat/voice AI disclosure copy inside widgets, portals, and onboarding emails to meet Article 50(1).",
  },
  {
    id: "q6_synthetic",
    label: "Synthetic Media & Watermarking Controls",
    article: "Article 50(2) & (4)",
    prompt: "Are AI-generated images, audio, video, or public-interest text outputs labelled visibly or marked with machine-readable metadata?",
    weight: 8,
    critical: false,
    remediation: "Implement C2PA/metadata watermarking and clear visible AI labelling guidelines for marketing and editorial teams.",
  },
  {
    id: "q7_data_gov",
    label: "Data Governance & Bias Testing",
    article: "Article 10",
    prompt: "For automated decision or scoring tools, have training/input datasets been reviewed for accuracy, representation, and bias?",
    weight: 9,
    critical: false,
    remediation: "Document input data provenance, retention limits, and periodic fairness/error-rate spot checks before scaling high-impact automations.",
  },
  {
    id: "q8_logging",
    label: "Technical Documentation & Event Logging",
    article: "Articles 11–12",
    prompt: "Do critical AI workflows retain immutable logs (prompts, versions, outputs, timestamps) and basic Annex IV technical documentation?",
    weight: 9,
    critical: false,
    remediation: "Enable audit logging on AI API calls and store model cards / system architecture sheets in a single compliance dossier.",
  },
  {
    id: "q9_oversight",
    label: "Human Oversight & Kill-Switch",
    article: "Article 14",
    prompt: "Can a trained human reviewer override, pause, or shut down AI decisions affecting customers, candidates, or employees?",
    weight: 9,
    critical: false,
    remediation: "Define escalation thresholds, human-in-the-loop sign-off rules, and a documented kill-switch procedure for high-impact models.",
  },
  {
    id: "q10_vendors",
    label: "Vendor DPA, Opt-Out & AI Contract Clauses",
    article: "Art. 26 / GDPR",
    prompt: "Have you verified vendor agreements exclude your customer data from model training and include incident/conformity support?",
    weight: 8,
    critical: false,
    remediation: "Audit enterprise AI vendor terms for zero-retention/no-training clauses, EU data residency, and Annex III documentation duties.",
  },
];

const fmtEur = (n) =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function initAiAudit(root) {
  const form = root.querySelector("[data-audit-form]");
  const resultsWrap = root.querySelector("[data-audit-results]");
  const printBtn = root.querySelector("[data-audit-print]");
  if (!form || !resultsWrap) return;

  function render() {
    const company = (form.querySelector('[name="company"]')?.value || "Your Organisation").trim() || "Your Organisation";
    const turnover = Math.max(0, Number(form.querySelector('[name="turnover"]')?.value) || 0);
    const isSme = Boolean(form.querySelector('[name="isSme"]')?.checked);

    let score = 0;
    let totalWeight = 0;
    const gaps = [];
    const passed = [];
    let prohibitedUnclear = false;

    for (const q of QUESTIONS) {
      totalWeight += q.weight;
      const val = form.querySelector(`[name="${q.id}"]:checked`)?.value || "no";
      if (val === "yes") {
        score += q.weight;
        passed.push(q);
      } else if (val === "partial") {
        score += q.weight * 0.5;
        gaps.push({ ...q, status: "Partial", pointsLost: q.weight * 0.5, severity: q.critical ? "HIGH" : "MEDIUM" });
      } else if (val === "na") {
        score += q.weight;
        passed.push({ ...q, na: true });
      } else {
        if (q.id === "q1_prohibited") prohibitedUnclear = true;
        gaps.push({ ...q, status: "Missing", pointsLost: q.weight, severity: q.critical ? "CRITICAL" : "HIGH" });
      }
    }

    const pct = Math.round((score / totalWeight) * 100);
    gaps.sort((a, b) => (b.critical ? 10 : 0) + b.pointsLost - ((a.critical ? 10 : 0) + a.pointsLost));

    // Fine ceiling calculation (Reg. 2024/1689 Art. 99)
    const fixedCap = prohibitedUnclear ? 35000000 : 15000000;
    const pctRate = prohibitedUnclear ? 0.07 : 0.03;
    const turnCap = turnover * pctRate;
    const maxFine = isSme ? Math.min(fixedCap, turnCap) : Math.max(fixedCap, turnCap);
    const fineRule = isSme
      ? `SME lower cap (min of ${fmtEur(fixedCap)} or ${(pctRate * 100).toFixed(0)}% turnover)`
      : `Enterprise cap (max of ${fmtEur(fixedCap)} or ${(pctRate * 100).toFixed(0)}% turnover)`;

    let band = "Audit Ready";
    let tone = "tone-safe";
    if (prohibitedUnclear || pct < 40) {
      band = "Critical Exposure";
      tone = "tone-urgent";
    } else if (pct < 70) {
      band = "High Priority Gaps";
      tone = "tone-warning";
    } else if (pct < 90) {
      band = "Action Needed";
      tone = "tone-info";
    }

    const today = new Date().toISOString().slice(0, 10);
    const topGapsHtml =
      gaps.length === 0
        ? `<div class="mtd-banner tone-safe" style="margin:12px 0;"><strong>No major gaps flagged!</strong> Keep your AI Inventory and Article 4 training logs refreshed quarterly.</div>`
        : `<div style="display:grid;gap:10px;margin:12px 0;">
            ${gaps
              .map(
                (g, i) => `
              <div style="border:1px solid #cbd5e1;border-left:4px solid ${g.severity === "CRITICAL" ? "#dc2626" : g.severity === "HIGH" ? "#d97706" : "#2563eb"};border-radius:8px;padding:12px;background:#fff;">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                  <strong>${i + 1}. ${esc(g.label)} (${esc(g.article)})</strong>
                  <span style="font-size:0.75rem;font-weight:700;padding:2px 8px;border-radius:999px;background:${g.severity === "CRITICAL" ? "#fee2e2;color:#991b1b" : g.severity === "HIGH" ? "#fef3c7;color:#92400e" : "#dbeafe;color:#1e40af"};">${esc(g.severity)} &bull; ${esc(g.status)}</span>
                </div>
                <p style="margin:0;font-size:0.88rem;color:#334155;">${esc(g.remediation)}</p>
              </div>`
              )
              .join("")}
          </div>`;

    resultsWrap.innerHTML = `
      <div class="card audit-report-sheet" style="border-top:5px solid #0f172a;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;border-bottom:1px solid #e2e8f0;padding-bottom:14px;margin-bottom:16px;">
          <div>
            <div style="font-size:0.75rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#dc2626;">AIRegReady Executive Diagnostic Report</div>
            <h2 style="margin:4px 0 4px;">EU AI Act Readiness Audit: ${esc(company)}</h2>
            <div style="font-size:0.82rem;color:#64748b;">Generated locally on ${esc(today)} &bull; Reg. (EU) 2024/1689 &bull; Zero server data stored</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:2.2rem;font-weight:800;line-height:1;color:#0f172a;">${pct}<span style="font-size:1rem;color:#64748b;">/100</span></div>
            <div style="font-size:0.78rem;font-weight:700;color:#475569;margin-top:4px;">${esc(band)}</div>
          </div>
        </div>

        <div class="mtd-banner ${tone}" style="margin-bottom:16px;">
          <strong>Overall Status: ${esc(band)}</strong> &mdash; ${gaps.length} gap(s) identified (${passed.length}/10 controls confirmed or N/A).
        </div>

        <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));margin-bottom:18px;">
          <div class="kpi-box"><div class="kpi-label">Readiness Score</div><div class="kpi-value">${pct}%</div><div style="font-size:0.76rem;color:#64748b;">${passed.length} of 10 complete</div></div>
          <div class="kpi-box highlight"><div class="kpi-label">Max Statutory Exposure</div><div class="kpi-value">${fmtEur(maxFine)}</div><div style="font-size:0.75rem;color:#64748b;">${esc(fineRule)}</div></div>
          <div class="kpi-box"><div class="kpi-label">Next Hard Deadline</div><div class="kpi-value" style="font-size:1.15rem;">2 Dec 2027</div><div style="font-size:0.76rem;color:#64748b;">Annex III High-Risk</div></div>
        </div>

        <h3 style="margin:18px 0 8px;">Prioritised Remediation Action Plan</h3>
        ${topGapsHtml}

        <div style="margin-top:18px;padding-top:14px;border-top:1px dashed #cbd5e1;font-size:0.78rem;color:#64748b;">
          <strong>Disclaimer:</strong> This self-assessment diagnostic is generated client-side for operational planning and does not constitute formal legal advice. Verify specific system classifications with qualified EU regulatory counsel.
        </div>
      </div>`;
  }

  form.addEventListener("change", render);
  form.addEventListener("input", render);
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      render();
      window.print();
    });
  }
  render();
}

document.querySelectorAll("[data-ai-audit]").forEach(initAiAudit);
