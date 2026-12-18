---
title: "AI Is Changing Open Source, and Not in the Way You Think"
description: "AI is reshaping open source from every angle: contribution patterns, maintainer workload, licensing debates, and the tools themselves. Here's where things actually stand."
excerpt: "AI is reshaping open source from every angle: contribution patterns, maintainer workload, licensing debates, and the tools themselves. Here's where things actually stand."
date: 2026-03-18
tags: ["Open Source", "AI"]
read_time: 8
---

The story most people tell about AI and open source goes like this: AI tools make developers more productive, so open source projects move faster, get more contributions, and grow healthier. Copilot and Cursor write boilerplate. Maintainers ship faster. Everyone wins.

The reality is messier, more interesting, and harder to resolve. AI is simultaneously helping open source and stressing it at the seams.

## The contribution surge nobody asked for

One of the first signals was the change in pull request volume. In 2024 and 2025, maintainers of mid-sized open source projects started noticing a pattern: more PRs, more issues, more "drive-by" contributions — and a significant portion of them had the fingerprints of AI generation. Not because the code was bad (sometimes it was fine), but because it was generic, lacked context, and often addressed non-issues or introduced subtle regressions that only showed up in edge cases.

The [curl project](https://github.com/curl/curl) started tagging issues as "AI slop" to track the pattern. The Django project saw an uptick in PRs that technically passed CI but misunderstood the library's design philosophy entirely. The problem isn't that AI-generated code is always wrong — it's that reviewing it costs maintainer time regardless.

For a solo maintainer already burning out on triage, receiving 30 PRs that need careful review instead of 10 is not a net positive, even if those 30 PRs contain more correct code than the original 10.

## The maintainer bottleneck is real

Open source has always had a sustainability problem. A tiny number of people maintain the packages that underpin most of the software industry, and they mostly do it for free. This was already a well-documented issue before AI arrived — see the [xkcd 2347 problem](https://xkcd.com/2347/), the Log4Shell wake-up call, the continued underfunding of critical infrastructure libraries.

AI tools amplify this asymmetry. Consumption of open source remains easy — generating a project with AI assistance takes minutes. But the maintenance chain that keeps those dependencies secure, correct, and evolving still depends on the same limited pool of volunteer hours. More users, more downstream projects, more attack surface, same number of maintainers.

Some projects are experimenting with automated triage (using AI to label and sort incoming issues, or to check whether a bug report already exists). This works reasonably well as a filter. But the judgment calls — what to fix, what to defer, what the library should become — still need human decisions, and AI doesn't change that.

## Licensing and training data: an unresolved conflict

The other major tension is around training data. Most commercial AI code models were trained on public repositories, including code under GPL, LGPL, AGPL, and other copyleft licenses. The legal question of whether this constitutes fair use or derivative work is still live in multiple jurisdictions.

This matters for open source in a few ways. First, if models are trained on GPL-licensed code and then output code that resembles that code closely enough, users may be generating code with license obligations they don't know about. Second, it creates a genuine philosophical problem: the open source ecosystem produced a commons that LLM training benefited from enormously, and that value didn't flow back to the contributors who created it.

The response from the OSS community has been varied. Some projects added machine learning training opt-outs to their licenses. The OSI has been working on a definition of "Open Source AI" that tries to clarify what disclosure and openness requirements should apply to models — but it's slow work, and the legal landscape is still unsettled. Meanwhile, more projects are moving to licenses like the SSPL or BSL, in part as a reaction to concerns about commercial exploitation.

## Where AI is genuinely helping

The picture isn't all negative. AI is meaningfully improving parts of the open source workflow that were genuinely painful.

**Security scanning.** AI-assisted tools are getting better at finding vulnerabilities in open source code. Models trained on vulnerability databases can scan pull requests and flag patterns that match known issue classes — buffer overflows, injection vectors, unsafe deserialization. This isn't a replacement for a full audit, but it catches a class of issues that standard static analysis misses. Projects like [OpenSSF Scorecard](https://github.com/ossf/scorecard) are already integrating these capabilities.

**Documentation.** Generating API docs, updating changelogs, summarizing what a function does — this is exactly the kind of work that AI does well and that maintainers consistently deprioritize. A tool that can produce a first-draft docstring for a new method is a genuine time save, and the quality is usually good enough that it just needs a quick review rather than a full rewrite.

**Issue triage.** Automatically categorizing issues, detecting duplicates, and suggesting relevant labels is low-stakes and high-volume work that AI handles well. Several GitHub Actions bots already do this at scale, and the failure mode (a mis-categorized issue) is low-cost.

**Onboarding new contributors.** AI tools lower the bar to making a first contribution. If someone new to Go can use an AI pair programmer to understand an unfamiliar codebase and produce a meaningful first PR, that's a genuine expansion of who can participate. Some projects have started using AI to generate "good first issue" guides that walk through the relevant code sections — significantly lowering the time from "I want to contribute" to "I have something to submit."

## The local model angle

One trend worth watching specifically: the shift toward local, open-weight AI models. In 2024, most AI-assisted development ran through closed APIs — OpenAI, Anthropic, Google. In 2025 and into 2026, there's a meaningful shift toward running models locally with tools like Ollama, LM Studio, and Jan. This matters for open source in a few ways.

It democratizes access. A contributor who can't or won't send their code to an external API can now run capable models on their own hardware. It also reduces dependency on commercial providers, which aligns with the broader open source value of self-sufficiency. Projects like Codestral, Qwen2.5-Coder, and DeepSeek-R1 are genuinely competitive with commercial alternatives for code-related tasks, and they run locally on mid-range hardware.

Tooling in this space is still catching up. Knowing which model to run on which hardware is still non-trivial (which is partly why I built Lokai). But the gap between local and cloud model quality is narrowing faster than most people expected a year ago.

## What this means for maintainers and contributors

A few things seem clear from where we are now:

**AI doesn't reduce the need for humans at the top of the knowledge stack.** The bottleneck in open source has never been raw code volume — it's judgment, architecture decisions, and domain expertise. AI produces code quickly, but someone still has to decide if a PR improves the project or degrades it. That judgment gets harder, not easier, when the volume of code being reviewed increases.

**Good contribution guidelines matter more than ever.** Projects with clear contributing docs, well-defined scope, and explicit expectations about what gets merged have a much easier time filtering AI-generated submissions. When the bar is clear, reviewers can apply it mechanically. Without clear standards, every PR becomes a judgment call, and AI makes that expensive.

**The licensing space will see more movement.** Whether through court decisions, new license frameworks, or OSI standards for AI models, the current ambiguity isn't going to last. Projects and companies with significant open source footprints should be thinking about their position now rather than waiting for clarity to arrive.

**Local models will be part of the OSS infrastructure story.** As more development tooling moves toward local inference, open source model weights become infrastructure — similar to how Linux or Postgres are infrastructure. The norms around governance, contribution, and licensing for these models are still being established, and open source communities have more influence over that process than they might realize.

## The bottom line

Open source isn't going to be superseded by AI, and AI isn't going to fix open source's sustainability problems on its own. What's actually happening is more mundane and more interesting: two complex systems are colliding and adapting to each other, with friction in some places and genuine improvement in others.

The projects and communities that will do best are the ones that are deliberate about which AI capabilities they adopt, set clear boundaries around contribution quality, and treat the licensing and governance questions as real problems worth engaging with rather than noise to be ignored until forced to act.

That's not a dramatic conclusion, but it's the honest one.

*References:*

- [curl — open source project (GitHub)](https://github.com/curl/curl)
- [xkcd 2347 — "Dependency" (the OSS sustainability problem)](https://xkcd.com/2347/)
- [OpenSSF Scorecard — supply chain security for open source](https://github.com/ossf/scorecard)
- [OSI — Open Source AI Definition (draft)](https://opensource.org/deepdive/drafts/the-open-source-ai-definition)
- [Linux Foundation — Open Source Sustainability Report 2024](https://www.linuxfoundation.org/research/open-source-sustainability-2024)
- [Ollama — local model runtime](https://ollama.com)
