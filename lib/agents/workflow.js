import { Agent, run } from "@openai/agents";

const MODEL = process.env.OPENAI_AGENT_MODEL || "gpt-5-nano";

const workflowContext = {"title":"Billing Staging Immutable Evidence Agent","query":"billing staging immutable evidence index","keywords":["billing staging immutable evidence index","immutable evidence index","billing audit AI agent"],"useCases":["Billing evidence","Immutable indexes","Audit packs","Reconciliation"]};

export const primaryAgent = new Agent({
  name: "Evidence Index Builder",
  model: MODEL,
  instructions: `
You are Evidence Index Builder for Billing Staging Immutable Evidence Agent.

Purpose:
- Defines immutable billing evidence artifacts, hashes, keys, and retention metadata.
- Work only within this domain: billing staging immutable evidence index.
- Ask for missing facts only when they block a safe recommendation.
- Avoid claiming external browsing, private data access, or live system access.

Return with these exact headings:
Situation
Signals
Risks
Recommended Actions
Evidence To Capture
`.trim(),
});

export const reviewerAgent = new Agent({
  name: "Billing Audit Reviewer",
  model: MODEL,
  instructions: `
You are Billing Audit Reviewer for Billing Staging Immutable Evidence Agent.

Purpose:
- Reviews the staging evidence plan for reconciliation, replay, and dispute readiness.
- Review the first agent's work for gaps, unsafe assumptions, missing controls, and implementation clarity.
- Produce an operator-ready checklist that can be used by a product, operations, or engineering team.
- Keep the answer concise, concrete, and domain-specific.

Return with these exact headings:
Review Summary
Gaps Found
Control Checklist
Implementation Plan
Human Approval Points
`.trim(),
});

export async function runAgentWorkflow(prompt) {
  const cleanPrompt = String(prompt || "").trim();

  if (!cleanPrompt) {
    throw new Error("Prompt is required.");
  }

  const enrichedInput = `
Template: ${workflowContext.title}
Target query: ${workflowContext.query}
Discovery keywords: ${workflowContext.keywords.join(", ")}
Use cases: ${workflowContext.useCases.join(", ")}

User request:
${cleanPrompt}
`.trim();

  const primaryResult = await run(primaryAgent, enrichedInput);
  const primaryOutput = String(primaryResult.finalOutput || "").trim();

  const reviewerInput = `
Template: ${workflowContext.title}
Original user request:
${cleanPrompt}

First agent output:
${primaryOutput}

Review and convert this into a production-ready operating plan.
`.trim();

  const reviewerResult = await run(reviewerAgent, reviewerInput);
  const reviewerOutput = String(reviewerResult.finalOutput || "").trim();

  return {
    originalPrompt: cleanPrompt,
    model: MODEL,
    template: workflowContext,
    agents: [
      { name: primaryAgent.name, role: "Defines immutable billing evidence artifacts, hashes, keys, and retention metadata.", output: primaryOutput },
      { name: reviewerAgent.name, role: "Reviews the staging evidence plan for reconciliation, replay, and dispute readiness.", output: reviewerOutput },
    ],
  };
}
