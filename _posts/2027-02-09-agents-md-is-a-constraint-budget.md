---
title: "AGENTS.md Is a Constraint Budget, Not an SOP"
description: "Long coding-agent instructions can constrain capable models. Write repository guidance around outcomes, safety boundaries, and verifiable invariants."
excerpt: "A repository instruction file is not a place to narrate every preferred step. It is a scarce constraint budget: spend it on requirements the agent cannot safely infer."
date: 2027-02-09
tags: ["AI", "DevOps", "Open Source"]
read_time: 3
image: /assets/og/agents-md-is-a-constraint-budget.png
---

An `AGENTS.md` file can make a coding agent more predictable. It can also spend the model's attention telling it how to do work it already knows how to do.

That is not an argument for deleting every instruction file. It is an argument for treating instructions as a constraint budget, and spending that budget on the parts of your repository that are genuinely easy to get wrong.

## Instructions can help and interfere

The strongest example I have seen is [Randal Olson's Superpowers experiment](https://www.randalolson.com/2026/12/12/superpowers-plugin-coding-agent/). He compared Codex runs on real coding issues with and without a plugin that prescribes a development process. In his tested setup, outcomes varied by model; the added process also increased runtime and token cost. His conclusion was not that planning or testing is bad. It was that a workflow that helps one model may constrain another.

That distinction matters for infrastructure work. A repository may need a hard rule such as "never apply Terraform to a real account from an agent run." It may not need a long list telling the agent which order to read every file, when to create a plan, or what shape every thought must take.

## Put boundaries before rituals

Instructions have different strengths:

- **Safety boundary:** Do not access production credentials or deploy without an explicit human action.
- **Project invariant:** Every Kubernetes workload must declare resource requests and limits.
- **Verification:** Run `terraform fmt -check` and the repository's offline validation before handing back a change.
- **Local convention:** Reuse the existing module and naming pattern.
- **Process preference:** Always write a five-step plan before editing.

The first three are usually concrete and testable. The last may help on a complex change, but making it universal can add ceremony to a one-line fix. A good test is whether the rule changes the final artifact or prevents a costly failure. If it only prescribes a path to the answer, consider whether the model needs that rule.

## A compact infrastructure instruction file

For a Terraform repository, a useful starting point might be:

```markdown
# Repository invariants
- Never use real cloud credentials or apply changes to a real account.
- Preserve the existing module boundaries and provider constraints.
- New resources must include the repository's required tags.
- Before handoff, run formatting and the offline validation documented in README.
- If validation requires credentials or a live service, report that limitation.
```

These rules describe boundaries and outcomes, not a mandatory internal monologue. The exact checks belong in the repository's scripts so a human and an agent can run the same verifier.

## Re-test the instructions when the model changes

Instructions that solved a real failure are worth keeping. Instructions copied from a template, never exercised, or duplicated across files are candidates for removal. When the model changes, test a representative task: did the rule prevent a mistake, improve the patch, or simply consume context?

I have not run a controlled comparison of `AGENTS.md` variants on infrastructure tasks. This is a practical interpretation of Olson's published results, not a claim that shorter instructions always win.

The durable part of repository guidance is the part that survives model upgrades: what must not happen, what the project requires, and how to verify the result. Keep those rules. Let the agent choose the route when the route is not itself a requirement.
