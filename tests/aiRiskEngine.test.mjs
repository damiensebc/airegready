import test from "node:test";
import assert from "node:assert/strict";
import { classifyAiUseCase } from "../src/lib/aiRiskEngine.mjs";

test("SME cap applies whichever is LOWER (Art. 99)", () => {
  const res = classifyAiUseCase({ domain: "hr", isSme: true, annualTurnoverEur: 2_000_000 });
  assert.equal(res.tier.id, "high-risk");
  assert.equal(res.maxPenaltyEur, 60_000); // 3% of €2M < €15M
});

test("Enterprise cap applies whichever is HIGHER", () => {
  const res = classifyAiUseCase({ domain: "hr", isSme: false, annualTurnoverEur: 10_000_000 });
  assert.equal(res.maxPenaltyEur, 15_000_000);
});

test("Prohibited AI triggers Art. 5 7% / €35M tier", () => {
  const res = classifyAiUseCase({ usesManipulationOrSocialScoring: true, isSme: true, annualTurnoverEur: 1_000_000 });
  assert.equal(res.tier.id, "prohibited");
  assert.equal(res.maxPenaltyEur, 70_000);
});

test("Chatbot/synthetic content triggers Art. 50 Transparency tier", () => {
  const res = classifyAiUseCase({ domain: "chatbot", isSme: true, annualTurnoverEur: 500_000 });
  assert.equal(res.tier.id, "transparency");
  assert.equal(res.maxPenaltyEur, 15_000);
});
