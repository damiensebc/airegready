import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyAiUseCase } from "../src/lib/aiRiskEngine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const config = JSON.parse(fs.readFileSync(path.join(ROOT, "config", "site.config.json"), "utf8"));
const useCases = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "use-cases.json"), "utf8"));
const siteUrl = config.siteUrl.replace(/\/+$/, "");

const esc = (s) => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const ensureDir = (d) => fs.mkdirSync(d, { recursive: true });
const writeOut = (rel, c) => { const f = path.join(DIST, rel); ensureDir(path.dirname(f)); fs.writeFileSync(f, c, "utf8"); };
const copyFile = (s, d) => { const f = path.join(DIST, d); ensureDir(path.dirname(f)); fs.copyFileSync(path.join(ROOT, s), f); };

if (fs.existsSync(DIST)) fs.rmSync(DIST, { recursive: true, force: true });
ensureDir(DIST);
copyFile("src/assets/styles.css", "assets/styles.css");
copyFile("src/assets/app.js", "assets/app.js");
copyFile("src/assets/audit.js", "assets/audit.js");
copyFile("src/lib/aiRiskEngine.mjs", "assets/aiRiskEngine.mjs");

writeOut("downloads/eu-ai-act-deadlines-2026-2028.ics", `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//AIRegReady//EU AI Act Timeline//EN
CALSCALE:GREGORIAN
BEGIN:VEVENT
UID:art50-2026@airegready
DTSTAMP:20261222T000000Z
DTSTART;VALUE=DATE:20261202
SUMMARY:EU AI Act Art. 50 Transitional Deadline
DESCRIPTION:Pre-existing GPAI and synthetic content systems must meet Article 50 transparency & watermarking rules.
END:VEVENT
BEGIN:VEVENT
UID:annexiii-2027@airegready
DTSTAMP:20261222T000000Z
DTSTART;VALUE=DATE:20271202
SUMMARY:EU AI Act Annex III High-Risk Deadline
DESCRIPTION:Stand-alone High-Risk AI systems (HR, credit, education, biometrics, infrastructure) must be fully compliant.
END:VEVENT
BEGIN:VEVENT
UID:annexi-2028@airegready
DTSTAMP:20261222T000000Z
DTSTART;VALUE=DATE:20280802
SUMMARY:EU AI Act Annex I Embedded Product Deadline
DESCRIPTION:High-risk AI embedded in EU-regulated products (medical devices, machinery, toys).
END:VEVENT
END:VCALENDAR
`);

const sitemapEntries = [];
const reg = (route, html, { priority = "0.75", changefreq = "monthly" } = {}) => {
  const norm = route === "/" ? "/" : `/${route.replace(/^\/+|\/+$/g, "")}/`;
  writeOut(norm === "/" ? "index.html" : `${norm.slice(1)}index.html`, html);
  sitemapEntries.push({ loc: `${siteUrl}${norm}`, lastmod: config.lastUpdated, changefreq, priority });
};
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const affGrid = () => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;">${config.affiliates.map((a) => `<div class="card" style="display:flex;flex-direction:column;"><div class="mtd-pill" style="align-self:flex-start;margin-bottom:8px;">${esc(a.badge)}</div><h3 style="margin:0 0 6px;">${esc(a.name)}</h3><p style="font-size:0.84rem;color:var(--ink-soft);margin:0 0 8px;">${esc(a.priceNote)}</p><p style="font-size:0.9rem;">${esc(a.bestFor)}</p><ul style="font-size:0.86rem;padding-left:18px;">${a.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul><a class="btn btn-secondary btn-sm" style="margin-top:auto;" href="${esc(a.url)}" target="_blank" rel="noopener sponsored">Explore ${esc(a.name)} &rarr;</a></div>`).join("")}</div>`;

const cfAnalytics = config.cloudflareAnalyticsToken ? `\n<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${esc(config.cloudflareAnalyticsToken)}"}'></script>` : "";
const layout = ({ title, description, canonicalPath, ldBlocks = [], body, isHome = false }) => `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(siteUrl + canonicalPath)}">
<meta property="og:type" content="${isHome ? "website" : "article"}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta name="google-site-verification" content="${esc(config.gscVerification)}">
<link rel="stylesheet" href="/assets/styles.css">${ldBlocks.map(ld).join("\n")}${cfAnalytics}
</head><body>
<header class="site-header"><div class="container nav-inner">
  <a class="brand" href="/"><span class="brand-mark" style="border-bottom-color:#dc2626;">AR</span><span>${esc(config.brand)}</span></a>
  <nav class="nav-links"><a href="/#use-cases">Use Cases (${useCases.length})</a><a href="/audit/">Free PDF Audit</a><a href="/annex-iii-high-risk/">High-Risk 2027</a><a href="/article-50-transparency/">Art. 50</a><a href="/consultants/">Consultants</a><a class="btn btn-primary btn-sm" href="/toolkit/">Compliance Kit (£${config.tier1LaunchPriceGbp})</a></nav>
</div></header>
<main>${body}</main>
<footer class="site-footer"><div class="container"><div class="footer-grid">
  <div><h4>${esc(config.brand)}</h4><p style="color:#94a3b8;margin:0 0 10px;">Free EU AI Act risk-tier classifier &amp; SME penalty exposure estimator. 100% browser-side, zero data stored.</p><a href="/downloads/eu-ai-act-deadlines-2026-2028.ics" download>Download EU AI Act Deadlines .ics</a></div>
  <div><h4>Compliance Hubs</h4><ul><li><a href="/">Risk Classifier &amp; Penalty Calc</a></li><li><a href="/annex-iii-high-risk/">Annex III High-Risk (Dec 2027)</a></li><li><a href="/article-50-transparency/">Article 50 Transparency</a></li><li><a href="/consultants/">Agency/DPO White-Label (£${config.tier2LaunchPriceGbp})</a></li><li><a href="/partners/">Partners &amp; Sponsorships</a></li><li><a href="/embed/">Free Embeddable Widget</a></li></ul></div>
  <div><h4>Popular Use Cases</h4><ul>${useCases.slice(0, 6).map((u) => `<li><a href="/use-cases/${u.slug}/">${esc(u.name)}</a></li>`).join("")}</ul></div>
</div><div class="footer-legal"><p style="margin:0;">Informational tool based on Regulation (EU) 2024/1689 &amp; Digital Omnibus timeline updates. Not legal advice. Some links may be partner links. &copy; ${new Date().getFullYear()} ${esc(config.brand)}.</p></div></div></footer>
<script type="module" src="/assets/app.js"></script></body></html>`;

const calcWidget = (defaultDomain = "hr") => `<div class="card" data-ai-calc id="classifier">
  <h2 style="margin-top:0;">EU AI Act Risk Tier &amp; Penalty Exposure Calculator</h2>
  <div class="two-col" style="margin-bottom:14px;">
    <div>
      <div class="field"><label for="aiDom">Primary AI System Type</label><select id="aiDom" data-field="domain" style="width:100%;padding:10px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);">
        <option value="hr"${defaultDomain === "hr" ? " selected" : ""}>HR / Recruiting / CV Screening (Annex III)</option>
        <option value="credit"${defaultDomain === "credit" ? " selected" : ""}>Credit / Insurance / Tenant Scoring</option>
        <option value="education"${defaultDomain === "education" ? " selected" : ""}>Education / Exam Grading</option>
        <option value="biometrics"${defaultDomain === "biometrics" ? " selected" : ""}>Biometrics / Identity KYC</option>
        <option value="chatbot"${defaultDomain === "chatbot" ? " selected" : ""}>Customer Chatbot / Voice AI (Art. 50)</option>
        <option value="content"${defaultDomain === "content" ? " selected" : ""}>Synthetic Media / Deepfake / Marketing</option>
        <option value="prohibited"${defaultDomain === "prohibited" ? " selected" : ""}>Workplace Emotion / Social Scoring (Art. 5)</option>
        <option value="minimal"${defaultDomain === "minimal" ? " selected" : ""}>Internal Productivity / OCR / Forecast</option>
      </select></div>
      <div class="field"><label for="aiTurn">Annual Global Turnover (€)</label><input id="aiTurn" type="number" step="100000" data-field="turnover" value="2500000" style="width:100%;padding:10px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);"></div>
    </div>
    <div>
      <label style="display:flex;gap:8px;align-items:center;margin:10px 0;"><input type="checkbox" data-field="isSme" checked> SME / Startup ("whichever is LOWER" cap)</label>
      <label style="display:flex;gap:8px;align-items:center;margin:10px 0;"><input type="checkbox" data-field="manip"> Involves social scoring / emotion recognition</label>
      <label style="display:flex;gap:8px;align-items:center;margin:10px 0;"><input type="checkbox" data-field="high"> Impacts employment, credit, health or access</label>
      <label style="display:flex;gap:8px;align-items:center;margin:10px 0;"><input type="checkbox" data-field="trans" checked> Interacts with users / generates synthetic media</label>
    </div>
  </div>
  <div data-out="banner" class="mtd-banner tone-warning" style="margin-bottom:14px;"></div>
  <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:0;">
    <div class="kpi-box"><div class="kpi-label">Risk Classification</div><div class="kpi-value" style="font-size:1.1rem;" data-out="tierLabel">—</div></div>
    <div class="kpi-box"><div class="kpi-label">Statutory Cap</div><div class="kpi-value" data-out="fixedCap">€0</div><div style="font-size:0.78rem;color:var(--ink-soft);">or <span data-out="pctCap">3%</span> turnover</div></div>
    <div class="kpi-box highlight"><div class="kpi-label">Your Max Exposure</div><div class="kpi-value" data-out="maxPenalty">€0</div><div style="font-size:0.75rem;color:var(--ink-soft);" data-out="ruleApplied"></div></div>
  </div>
</div>`;

reg("/", layout({
  isHome: true,
  title: `AIRegReady — EU AI Act 2026–2027 Risk Classifier & Penalty Calculator`,
  description: "Free EU AI Act classifier for SMEs & SaaS teams: check Prohibited Art. 5, Transparency Art. 50 & High-Risk Annex III (Dec 2027) status and max fine exposure.",
  canonicalPath: "/",
  ldBlocks: [{ "@context": "https://schema.org", "@type": "WebApplication", name: "AIRegReady EU AI Act Classifier", url: `${siteUrl}/`, applicationCategory: "BusinessApplication", offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" } }],
  body: `<section class="hero"><div class="container">
    <div class="eyebrow">Art. 50 Transparency LIVE &bull; Annex III High-Risk Deadline: 2 Dec 2027</div>
    <h1>EU AI Act Risk Classifier &amp; SME Fine Calculator</h1>
    <p class="lead">Instantly classify ${useCases.length}+ B2B AI systems, verify whether the Article 99 SME lower-cap rule applies, and download audit-ready compliance templates before enforcement hits.</p>
    <div class="btn-row"><a class="btn btn-primary" href="/audit/">Start Free PDF Audit</a><a class="btn btn-secondary" href="#classifier">Quick Risk Classifier</a><a class="btn btn-secondary" href="/toolkit/">SME Compliance Kit (£${config.tier1LaunchPriceGbp})</a><a class="btn btn-secondary" href="/downloads/eu-ai-act-deadlines-2026-2028.ics" download>Free .ics Timeline</a></div>
  </div></section>
  <section class="section"><div class="container">${calcWidget("hr")}</div></section>
  <section class="section" id="use-cases" style="padding-top:0;"><div class="container">
    <h2>Browse ${useCases.length} Real-World AI Use Case Assessments</h2>
    <input type="search" data-dir-search placeholder="Search AI use case or sector (e.g. CV, chatbot, deepfake)..." style="width:100%;max-width:480px;padding:11px 14px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);margin-bottom:8px;">
    <p data-dir-count style="font-size:0.84rem;color:var(--ink-soft);margin:0 0 16px;"></p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;">
      ${useCases.map((u) => { const c = classifyAiUseCase({ domain: u.domain, generatesSyntheticOrChatsWithUsers: u.domain === "chatbot" || u.domain === "content" || u.domain === "deepfake" }); return `<a class="card" data-dir-card data-search="${esc(u.name + " " + u.sector + " " + c.tier.label)}" href="/use-cases/${u.slug}/" style="padding:16px;display:block;"><div class="mtd-pill" style="margin-bottom:6px;">${esc(c.tier.id.toUpperCase())}</div><div style="font-weight:700;color:var(--navy);">${esc(u.name)}</div><div style="font-size:0.8rem;color:var(--ink-soft);">${esc(u.sector)}</div></a>`; }).join("\n      ")}
    </div>
  </div></section>
  <section class="section" style="background:var(--surface-alt);"><div class="container"><h2>Automated AI Governance &amp; Privacy Platforms</h2>${affGrid()}</div></section>`,
}), { priority: "1.0", changefreq: "weekly" });

for (const u of useCases) {
  const c = classifyAiUseCase({ domain: u.domain, isSme: true, annualTurnoverEur: 2500000, generatesSyntheticOrChatsWithUsers: ["chatbot", "content", "deepfake"].includes(u.domain) });
  reg(`/use-cases/${u.slug}/`, layout({
    title: `Is ${u.name} High-Risk Under the EU AI Act? (2026–2027) | ${config.brand}`,
    description: `${u.name} (${u.sector}) EU AI Act classification: ${c.tier.label}. Deadline: ${c.tier.deadline}. Required controls & SME penalty calculator.`,
    canonicalPath: `/use-cases/${u.slug}/`,
    ldBlocks: [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: `What EU AI Act risk tier is ${u.name}?`, acceptedAnswer: { "@type": "Answer", text: `${c.tier.label}. ${u.note}` } }] }],
    body: `<section class="hero hero-compact"><div class="container"><div class="eyebrow">${esc(u.sector)} &bull; ${esc(c.tier.deadline)}</div><h1>${esc(u.name)} — EU AI Act Assessment</h1><p class="lead"><strong>Tier:</strong> ${esc(c.tier.label)}. ${esc(u.note)}</p></div></section>
    <section class="section"><div class="container">${calcWidget(u.domain)}<div style="margin-top:24px;"><h2>Compliance Automation Partners</h2>${affGrid()}</div></div></section>`,
  }), { priority: "0.8" });
}

reg("/annex-iii-high-risk/", layout({
  title: `EU AI Act Annex III High-Risk Compliance Guide (2 Dec 2027) | ${config.brand}`,
  description: "Full checklist for Annex III High-Risk AI systems before 2 December 2027: risk management, data governance, event logging, human oversight & documentation.",
  canonicalPath: "/annex-iii-high-risk/",
  ldBlocks: [{ "@context": "https://schema.org", "@type": "Article", headline: "EU AI Act Annex III High-Risk Compliance Checklist" }],
  body: `<section class="hero hero-compact"><div class="container"><div class="eyebrow">Deadline: 2 December 2027</div><h1>Annex III High-Risk AI Requirements</h1></div></section><section class="section"><div class="container"><div class="card"><ul><li>Continuous risk management lifecycle testing</li><li>Bias &amp; quality governance on training/validation datasets</li><li>Technical documentation dossier &amp; automated event logging</li><li>Human oversight controls &amp; kill-switch procedure</li><li>Conformity assessment &amp; Fundamental Rights Impact Assessment (FRIA) where required</li></ul><a class="btn btn-primary" href="/toolkit/">Get High-Risk Documentation Kit (£${config.tier1LaunchPriceGbp})</a></div></div></section>`,
}), { priority: "0.95", changefreq: "weekly" });

reg("/article-50-transparency/", layout({
  title: `EU AI Act Article 50 Transparency & Deepfake Labelling Rules | ${config.brand}`,
  description: "Live obligations for chatbots, voice AI, deepfakes & synthetic media: disclosure text, watermarking & machine-readable metadata.",
  canonicalPath: "/article-50-transparency/",
  ldBlocks: [{ "@context": "https://schema.org", "@type": "Article", headline: "EU AI Act Article 50 Transparency Guide" }],
  body: `<section class="hero hero-compact"><div class="container"><div class="eyebrow">LIVE ENFORCEMENT</div><h1>Article 50 Transparency &amp; Synthetic Media Rules</h1></div></section><section class="section"><div class="container">${affGrid()}</div></section>`,
}), { priority: "0.9" });

reg("/consultants/", layout({
  title: `White-Label EU AI Act Toolkit for Consultants, Agencies & DPOs | ${config.brand}`,
  description: "Unlimited-client white-label AI inventory register, risk scoring matrix & 5 client outreach scripts for GDPR/AI consultants and agencies.",
  canonicalPath: "/consultants/",
  ldBlocks: [{ "@context": "https://schema.org", "@type": "Product", name: config.tier2Name, offers: { "@type": "Offer", price: String(config.tier2LaunchPriceGbp), priceCurrency: "GBP" } }],
  body: `<section class="hero hero-compact"><div class="container"><div class="eyebrow">B2B Unlimited-Client Licence</div><h1>White-Label EU AI Act Toolkit for DPOs &amp; Agencies</h1><a class="btn btn-primary" href="${esc(config.tier2CheckoutUrl)}" target="_blank" rel="noopener">Get Agency Licence — £${config.tier2LaunchPriceGbp}</a></div></section>`,
}), { priority: "0.9" });

reg("/audit/", layout({
  title: `Free EU AI Act 10-Point Diagnostic Audit & PDF Report | ${config.brand}`,
  description: "Run a 2-minute EU AI Act self-assessment across Article 5, Article 4, Article 50 & Annex III, calculate SME fine exposure, and print/download your Executive PDF Audit.",
  canonicalPath: "/audit/",
  ldBlocks: [{ "@context": "https://schema.org", "@type": "WebApplication", name: "AIRegReady EU AI Act Diagnostic PDF Audit", url: `${siteUrl}/audit/`, applicationCategory: "BusinessApplication", offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" } }],
  body: `<style>
@media print {
  header.site-header, footer.site-footer, .no-print { display: none !important; }
  body { background: #fff !important; }
  .section { padding: 0 !important; }
  .audit-report-sheet { border: none !important; box-shadow: none !important; padding: 0 !important; }
}
.audit-q { border-bottom: 1px solid var(--border); padding: 14px 0; }
.audit-q:last-child { border-bottom: none; }
.audit-opts { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 8px; font-size: 0.9rem; }
.audit-opts label { display: flex; align-items: center; gap: 5px; cursor: pointer; }
</style>
<section class="hero hero-compact no-print"><div class="container">
  <div class="eyebrow">Instant Diagnostic &bull; Print-Ready A4 PDF &bull; Zero Data Stored</div>
  <h1>EU AI Act 10-Point Diagnostic Audit</h1>
  <p class="lead">Answer 10 structured questions to generate a personalised readiness score, statutory fine ceiling, and printable Executive Remediation Report — 100% locally in your browser.</p>
</div></section>
<section class="section"><div class="container" data-ai-audit>
  <form class="card no-print" data-audit-form style="margin-bottom:24px;">
    <h2 style="margin-top:0;">1. Organisation Profile</h2>
    <div class="two-col" style="margin-bottom:14px;">
      <div class="field"><label for="audCo">Company / Team Name</label><input id="audCo" name="company" type="text" placeholder="Acme AI Ltd" style="width:100%;padding:10px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);"></div>
      <div class="field"><label for="audTurn">Annual Global Turnover (€)</label><input id="audTurn" name="turnover" type="number" step="100000" value="2500000" style="width:100%;padding:10px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);"></div>
    </div>
    <label style="display:flex;align-items:center;gap:8px;margin-bottom:16px;font-size:0.92rem;cursor:pointer;"><input type="checkbox" name="isSme" checked> Qualifies as EU SME (&lt;250 staff &amp; &le;€50M turnover — lower fine cap applies)</label>

    <h2 style="margin:10px 0 6px;">2. 10-Point Compliance Controls</h2>
    ${[
      ["q1_prohibited", "1. Article 5 Prohibited Practices Screen", "Verified none of your AI tools perform social scoring, subliminal manipulation, untargeted facial scraping, or workplace/school emotion recognition?", "yes", "partial", "no"],
      ["q2_annex3", "2. Annex III High-Risk Classification", "Formally checked whether any tool is High-Risk (HR/CV screening, credit/insurance scoring, education grading, biometrics, safety)?", "yes", "partial", "no"],
      ["q3_inventory", "3. Central AI System Inventory Register", "Single up-to-date AI System Register listing model name, vendor, owner, EU reach, and data processed?", "yes", "partial", "no"],
      ["q4_literacy", "4. Staff AI Literacy Training (Article 4 — In Force)", "Staff using/overseeing AI received documented training on risks, bias, and safe prompting?", "yes", "partial", "no"],
      ["q5_art50_chatbot", "5. Article 50 Chatbot & User Disclosure", "End users clearly see a notice when interacting with a chatbot, voice AI, or automated support system?", "yes", "partial", "no"],
      ["q6_synthetic", "6. Synthetic Media & Watermarking", "AI-generated images, audio, video, or public-interest text outputs visibly labelled or watermarked?", "yes", "partial", "no"],
      ["q7_data_gov", "7. Data Governance & Bias Testing (Article 10)", "Training/input datasets for automated scoring reviewed for accuracy, representation, and bias?", "yes", "partial", "no"],
      ["q8_logging", "8. Technical Documentation & Event Logging", "Critical AI workflows retain audit logs (prompts, versions, timestamps) and basic technical docs?", "yes", "partial", "no"],
      ["q9_oversight", "9. Human Oversight & Kill-Switch (Article 14)", "Trained human reviewer can override, pause, or shut down AI decisions affecting users/candidates?", "yes", "partial", "no"],
      ["q10_vendors", "10. Vendor DPA & No-Training Clauses", "Vendor agreements exclude customer data from model training and support incident/conformity duties?", "yes", "partial", "no"],
    ].map(([id, title, desc], idx) => `<div class="audit-q">
      <strong>${esc(title)}</strong>
      <p style="margin:3px 0 0;font-size:0.86rem;color:var(--ink-muted);">${esc(desc)}</p>
      <div class="audit-opts">
        <label><input type="radio" name="${id}" value="yes"${idx === 0 || idx === 3 ? "" : ""}> Yes</label>
        <label><input type="radio" name="${id}" value="partial"${idx % 2 === 1 ? " checked" : ""}> Partial</label>
        <label><input type="radio" name="${id}" value="no"${idx % 2 === 0 ? " checked" : ""}> No / Unsure</label>
        <label><input type="radio" name="${id}" value="na"> N/A</label>
      </div>
    </div>`).join("\n    ")}

    <div class="btn-row" style="margin-top:18px;">
      <button type="button" class="btn btn-primary" data-audit-print>Download / Print Executive Audit PDF &rarr;</button>
      <a class="btn btn-secondary" href="${esc(config.tier1CheckoutUrl)}" target="_blank" rel="noopener">Unlock Remediation Kit (£${config.tier1LaunchPriceGbp})</a>
    </div>
  </form>

  <div data-audit-results></div>

  <div class="card no-print" style="margin-top:24px;background:linear-gradient(135deg,#0f172a,#1e293b);color:#fff;">
    <div class="eyebrow" style="margin-bottom:8px;">Turn This Audit Into Finished Compliance Docs</div>
    <h2 style="color:#fff;margin-top:0;">Close Every Flagged Gap Today (Save €15,000+ in Legal Fees)</h2>
    <p style="color:#cbd5e1;max-width:68ch;">Download our editable AI Inventory Register (.xlsx), Staff AI Literacy Policy, Article 50 Chatbot Disclosures, and Annex III Risk Matrix — one-off purchase, zero subscriptions.</p>
    <div class="btn-row">
      <a class="btn btn-primary" href="${esc(config.tier1CheckoutUrl)}" target="_blank" rel="noopener">Get SME Remediation Kit &mdash; £${config.tier1LaunchPriceGbp}</a>
      <a class="btn btn-secondary" href="${esc(config.tier2CheckoutUrl)}" target="_blank" rel="noopener">Agency / DPO White-Label Pack &mdash; £${config.tier2LaunchPriceGbp}</a>
    </div>
  </div>
</div></section>
<script type="module" src="/assets/audit.js"></script>`,
}), { priority: "0.95", changefreq: "weekly" });

reg("/toolkit/", layout({
  title: `AIRegReady SME EU AI Act Compliance Kits | ${config.brand}`,
  description: "Plug-and-play AI Inventory Register (.xlsx), Annex III Risk Scoring Matrix, Article 50 Disclosure Templates & Staff AI Literacy Policy.",
  canonicalPath: "/toolkit/",
  ldBlocks: [{ "@context": "https://schema.org", "@type": "OfferCatalog", name: "AIRegReady Digital Products" }],
  body: `<section class="hero hero-compact"><div class="container"><div class="eyebrow">Save €15,000+ in Legal Drafting Fees</div><h1>EU AI Act SME &amp; Agency Compliance Kits</h1></div></section>
  <section class="section"><div class="container"><div class="two-col">
    <div class="card"><div class="mtd-pill">Tier 1 &bull; SMEs &amp; Startups</div><h2>£${config.tier1LaunchPriceGbp} <span style="font-size:0.9rem;color:var(--ink-soft);text-decoration:line-through;">£${config.tier1PriceGbp}</span></h2><h3>${esc(config.tier1Name)}</h3><ul><li>AI System Inventory &amp; Risk Register (.xlsx)</li><li>Staff AI Usage &amp; Literacy Policy (HTML/PDF)</li><li>Article 50 Chatbot &amp; Media Disclosures</li><li>EU AI Act 2026–2028 Deadlines (.ics)</li></ul><a class="btn btn-primary" href="${esc(config.tier1CheckoutUrl)}" target="_blank" rel="noopener">Get SME Kit &rarr;</a></div>
    <div class="card" style="border:2px solid var(--emerald);"><div class="mtd-pill">Tier 2 &bull; Consultants &amp; DPOs</div><h2>£${config.tier2LaunchPriceGbp} <span style="font-size:0.9rem;color:var(--ink-soft);text-decoration:line-through;">£${config.tier2PriceGbp}</span></h2><h3>${esc(config.tier2Name)}</h3><ul><li>Unlimited-client white-label licence</li><li>All unbranded registers &amp; policies</li><li>5 B2B client readiness email scripts</li></ul><a class="btn btn-primary" href="${esc(config.tier2CheckoutUrl)}" target="_blank" rel="noopener">Get White-Label Pack &rarr;</a></div>
  </div></div></section>`,
}), { priority: "0.95", changefreq: "weekly" });

reg("/embed/", layout({
  title: `Free Embeddable EU AI Act Risk Checker Widget | ${config.brand}`,
  description: "Embed our zero-cookie EU AI Act risk tier widget on your privacy, SaaS, or legal blog.",
  canonicalPath: "/embed/",
  ldBlocks: [{ "@context": "https://schema.org", "@type": "WebPage", name: "Free EU AI Act Widget" }],
  body: `<section class="hero hero-compact"><div class="container"><h1>Embed the EU AI Act Risk Widget</h1></div></section><section class="section"><div class="container"><div class="card"><button type="button" class="btn btn-primary btn-sm" data-copy-target="ec" style="margin-bottom:10px;">Copy Snippet</button><pre class="code-box" id="ec">&lt;iframe src="${esc(siteUrl)}/embed/widget/" width="100%" height="340" style="border:1px solid #cbd5e1;border-radius:12px;" title="EU AI Act Checker" loading="lazy"&gt;&lt;/iframe&gt;&lt;p style="font-size:12px;color:#64748b;"&gt;Powered by &lt;a href="${esc(siteUrl)}/" target="_blank" rel="noopener"&gt;AIRegReady&lt;/a&gt;&lt;/p&gt;</pre></div></div></section>`,
}));

writeOut("embed/widget/index.html", `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EU AI Act Mini Checker</title><meta name="description" content="Embeddable EU AI Act penalty widget."><link rel="stylesheet" href="/assets/styles.css"><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebApplication", name: "EU AI Act Mini Widget" })}</script></head><body style="background:#fff;padding:12px;"><div class="card" data-ai-calc style="box-shadow:none;padding:14px;"><h2 style="margin:0 0 8px;font-size:1rem;">EU AI Act Quick Fine Checker</h2><div class="field" style="margin-bottom:8px;"><label for="wT">Annual Turnover (€)</label><input id="wT" type="number" data-field="turnover" value="2000000" style="width:100%;padding:6px;border:1px solid var(--border-strong);border-radius:6px;"></div><div data-out="banner" class="mtd-banner tone-warning" style="margin:8px 0;"></div><div style="display:flex;justify-content:space-between;font-size:0.8rem;"><span>Max SME Fine: <strong data-out="maxPenalty">€0</strong></span><a href="${esc(siteUrl)}/" target="_blank" rel="noopener">Full Tool &rarr;</a></div></div><script type="module" src="/assets/app.js"></script></body></html>`);
sitemapEntries.push({ loc: `${siteUrl}/embed/widget/`, lastmod: config.lastUpdated, changefreq: "monthly", priority: "0.4" });

reg("/partners/", layout({
  title: `Partners, Direct Sponsorships & 40% Affiliates | ${config.brand}`,
  description: "Partner with AIRegReady: sponsor EU AI Act compliance & risk classifier pages, license our DPO white-label toolkit, or earn 40% Payhip commissions.",
  canonicalPath: "/partners/",
  ldBlocks: [{ "@context": "https://schema.org", "@type": "WebPage", name: "AIRegReady Partners & Sponsorships", url: `${siteUrl}/partners/` }],
  body: `<section class="hero hero-compact"><div class="container"><div class="eyebrow">Direct B2B Sponsorships &bull; White-Label &bull; 40% Affiliate</div><h1>Partner With ${esc(config.brand)}</h1><p class="lead">Reach EU/UK SaaS founders, SMEs, and DPOs preparing for Article 50 transparency &amp; Dec 2027 Annex III high-risk AI deadlines.</p></div></section>
  <section class="section"><div class="container"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;">
    <div class="card"><h3>Direct B2B Sponsorships</h3><p>Feature your AI governance, GRC, or legal-tech platform across all ${useCases.length} EU AI Act use-case pages.</p><p style="font-weight:700;color:var(--navy);">From £750/mo &bull; Direct invoice</p>${config.contactEmail ? `<a class="btn btn-primary btn-sm" href="mailto:${esc(config.contactEmail)}?subject=AIRegReady%20Sponsorship">Enquire Now &rarr;</a>` : `<a class="btn btn-secondary btn-sm" href="/toolkit/">View Live Packs &rarr;</a>`}</div>
    <div class="card"><h3>DPO &amp; Agency White-Label</h3><p>Deliver unbranded AI registers, risk policies &amp; client emails to unlimited clients under your consultancy brand.</p><p style="font-weight:700;color:var(--navy);">£${config.tier2LaunchPriceGbp} one-off &bull; Unlimited clients</p><a class="btn btn-secondary btn-sm" href="/consultants/">View Agency Kit &rarr;</a></div>
    <div class="card"><h3>40% Payhip Affiliate Program</h3><p>Earn 40% per sale promoting AIRegReady compliance kits (£${config.tier1LaunchPriceGbp}–£${config.tier2LaunchPriceGbp}) to AI, privacy &amp; SaaS audiences.</p><p style="font-weight:700;color:var(--navy);">£0 to join &bull; Monthly payouts</p><a class="btn btn-primary btn-sm" href="${esc(config.payhipAffiliateUrl || config.payhipStoreUrl)}" target="_blank" rel="noopener">Open Payhip Store &rarr;</a></div>
  </div></div></section>`,
}), { priority: "0.6" });

writeOut("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.map((e) => `  <url><loc>${esc(e.loc)}</loc><lastmod>${e.lastmod}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`).join("\n")}\n</urlset>\n`);
writeOut("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
writeOut("_headers", `/*\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n\n/assets/*\n  Cache-Control: public, max-age=604800\n\n/embed/widget/*\n  ! X-Frame-Options\n  Content-Security-Policy: frame-ancestors *\n`);
writeOut(`${config.indexNowKey}.txt`, `${config.indexNowKey}\n`);
console.log(`Built ${sitemapEntries.length} pages into dist/.`);
