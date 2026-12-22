/**
 * EU AI Act (Regulation (EU) 2024/1689 + Digital Omnibus Update)
 * Risk Classification & Article 99 Penalty Exposure Engine
 */

export const TIERS = {
  PROHIBITED: {
    id: "prohibited",
    label: "Prohibited AI (Article 5)",
    tone: "danger",
    deadline: "LIVE NOW (Since 2 Feb 2025)",
    fixedCapEur: 35_000_000,
    pctCap: 0.07,
    summary: "Banned in the EU. Cease deployment immediately or redesign to remove prohibited manipulation, social scoring, or unauthorized biometric categorization.",
  },
  HIGH_RISK: {
    id: "high-risk",
    label: "High-Risk AI (Annex III)",
    tone: "warning",
    deadline: "2 December 2027 (Annex III)",
    fixedCapEur: 15_000_000,
    pctCap: 0.03,
    summary: "Requires risk management system, data governance, technical documentation, automated logging, human oversight & conformity assessment before Dec 2027.",
  },
  TRANSPARENCY: {
    id: "transparency",
    label: "Limited / Transparency Risk (Article 50)",
    tone: "info",
    deadline: "LIVE NOW (2 Aug / 2 Dec 2026)",
    fixedCapEur: 15_000_000,
    pctCap: 0.03,
    summary: "Must disclose AI interaction to users and label/watermark synthetic audio, image, video or text outputs.",
  },
  MINIMAL: {
    id: "minimal",
    label: "Minimal Risk AI",
    tone: "safe",
    deadline: "AI Literacy Applies (Voluntary Codes)",
    fixedCapEur: 7_500_000,
    pctCap: 0.01,
    summary: "No heavy conformity assessment required. Maintain basic staff AI literacy records (Art. 4) and internal usage policy.",
  },
};

export function classifyAiUseCase({
  domain = "general",
  isSme = true,
  annualTurnoverEur = 2_000_000,
  usesManipulationOrSocialScoring = false,
  impactsEmploymentCreditOrHealth = false,
  generatesSyntheticOrChatsWithUsers = true,
} = {}) {
  let tier = TIERS.MINIMAL;
  if (usesManipulationOrSocialScoring || domain === "prohibited") {
    tier = TIERS.PROHIBITED;
  } else if (impactsEmploymentCreditOrHealth || ["hr", "credit", "education", "biometrics", "infrastructure", "legal"].includes(domain)) {
    tier = TIERS.HIGH_RISK;
  } else if (generatesSyntheticOrChatsWithUsers || ["chatbot", "content", "marketing", "deepfake"].includes(domain)) {
    tier = TIERS.TRANSPARENCY;
  }

  const turnover = Math.max(0, Number(annualTurnoverEur) || 0);
  const pctAmount = turnover * tier.pctCap;
  // Article 99 SME protection: "whichever is LOWER" for SMEs/startups; "whichever is HIGHER" for large enterprises.
  const maxPenaltyEur = isSme ? Math.min(tier.fixedCapEur, pctAmount) : Math.max(tier.fixedCapEur, pctAmount);
  const ruleApplied = isSme
    ? `SME cap rule: lower of €${(tier.fixedCapEur / 1e6).toFixed(1)}M or ${(tier.pctCap * 100).toFixed(0)}% global turnover`
    : `Enterprise rule: higher of €${(tier.fixedCapEur / 1e6).toFixed(1)}M or ${(tier.pctCap * 100).toFixed(0)}% global turnover`;

  return {
    tier,
    isSme,
    annualTurnoverEur: turnover,
    fixedCapEur: tier.fixedCapEur,
    pctAmountEur: pctAmount,
    maxPenaltyEur,
    ruleApplied,
  };
}
