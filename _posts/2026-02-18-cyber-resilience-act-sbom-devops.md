---
title: "Cyber Resilience Act, SBOM, and Why DevOps Becomes Mandatory"
description: "What the EU Cyber Resilience Act changes for product teams, why SBOM matters, and why DevOps becomes mandatory to stay compliant."
excerpt: "A practical guide to CRA obligations, SBOM expectations, and why DevOps automation is now essential for compliance."
date: 2026-02-18
tags: ["Cybersecurity", "CRA", "DevOps"]
read_time: 10
image: "/images/infographie.png"
---

The Cyber Resilience Act (CRA) is a turning point for software and connected products in Europe. For years, teams could treat cybersecurity as "important but negotiable." With CRA, that changes: cybersecurity becomes a baseline legal requirement for products with digital elements sold on the EU market.

This article explains what the CRA changes, where SBOM fits in, and why this is not only a security topic anymore. It is now a delivery topic, a lifecycle topic, and a DevOps topic.

## Infographic: CRA and SBOM workflow

The Excalidraw below summarizes the CRA scope, timelines, and an end-to-end SBOM-oriented workflow (generate, scan, distribute, react).

*Use alt + R to switch to read-only mode*

<iframe
  src="https://excalidraw.com/#json=IngAALGvzt8MGFzyJYuL1,6j_XBE2krx-d_JRzZtQOYw"
  title="Cyber Resilience Act infographic"
  loading="lazy"
  style="width:100%; height:520px; border:1px solid var(--color-border-light); background:#fff;">
</iframe>

[Open the infographic in full resolution ↗](/images/infographie.png){:target="_blank" rel="noopener noreferrer"}

## What the CRA is, in practical terms

The CRA is the first EU-wide regulation that sets a minimum cybersecurity level for connected products. It applies across all Member States and is phased in over time. The objective is straightforward: improve cybersecurity for products entering and operating in the EU market.

One key idea is broad product scope. If a product contains digital elements and can connect directly or indirectly to a device or a network, it is likely in scope. This includes:

- Consumer devices (phones, wearables, smart home products, connected toys)
- Industrial and B2B systems (gateways, metering components, firewalls, embedded processors)
- Software products (mobile apps, games, accounting software, desktop software)

Non-commercial open-source software is generally exempt, but once software is commercialized and part of a marketed product, organizations need to evaluate obligations carefully.

## Timeline: why teams must start now

The CRA enters into force shortly after publication in the Official Journal, with staged implementation. A practical planning assumption for engineering organizations is that products newly placed on the market must comply by the end of 2027.

If your roadmap still treats compliance work as "later," that is risky. Security lifecycle work (architecture, SBOM quality, vulnerability handling, release governance) cannot be done in one quarter at the end.

## What manufacturers must do

### 1) Build with security by design and secure by default

CRA pushes security left into product development. Teams are expected to perform risk assessment, reduce attack surface, protect data in transit and at rest, and avoid insecure defaults (for example weak default credentials). Automatic update capability and vulnerability handling are also central expectations.

### 2) Prove conformity

A declaration of conformity is required. Depending on product category, conformity can be self-assessed or require a notified third party (CAB). Teams already familiar with CE-style verification processes have a structural advantage.

### 3) Disclose vulnerabilities

CRA introduces stronger reporting obligations for actively exploited vulnerabilities and severe incidents, with ENISA-centered reporting workflows. This means incident processes must be operational, not theoretical.

### 4) Maintain security through support life

Security updates and vulnerability remediation are expected throughout the support period (often around 5 years). This is critical: compliance is not a launch-day event, it is a lifecycle commitment.

## Why SBOM is central to CRA execution

The CRA explicitly raises the need for software component transparency. In operational terms, that means you need a trustworthy SBOM process.

Think of SBOM as the ingredient list for software. Without it, you cannot reliably answer questions that regulators, customers, and incident responders will ask:

- Which components are inside this product version?
- Which licenses apply?
- Which known vulnerabilities are associated with specific components?
- Which shipped artifacts are impacted by a newly disclosed CVE?

From the SPDX specification perspective, an SBOM captures package composition and can include provenance, licensing, and security-related information/relationships. That is exactly the traceability foundation compliance programs need.

## How this impacts developers day to day

### Dependencies are now compliance objects

Choosing a package version is no longer only a feature delivery decision. It also affects legal exposure, vulnerability posture, and response time during incidents.

### Definition of done gets stricter

A feature is not truly done if its artifact cannot be traced, scanned, and maintained securely. Teams need repeatable proof attached to releases, not ad-hoc manual exports.

### Security debt becomes visible debt

Unknown components, outdated images, or unowned transitive dependencies become measurable gaps that will surface during audits, procurement reviews, and incident response.

## Why DevOps is mandatory (not optional)

CRA obligations map directly to DevOps capabilities. Without CI/CD automation, artifact metadata, and operational feedback loops, sustained compliance is unrealistic.

At minimum, organizations need a pipeline that can:

1. **Generate** an SBOM for every build artifact (containers, binaries, packages).
2. **Scan** continuously for known vulnerabilities and policy violations.
3. **Distribute** artifacts and SBOMs together (or with stable references/attestations).
4. **React** quickly when new CVEs affect shipped versions.

Tools like Syft make this workflow practical in CI by producing SPDX/CycloneDX formats and enabling machine-readable handoff into security and governance tooling.

Example pipeline integration:

```bash
# Generate SBOM during CI build
syft packages docker:myapp:latest -o spdx-json > sbom.json

# Scan for vulnerabilities
grype sbom:./sbom.json

# Attach SBOM to artifact in registry
cosign attach sbom --sbom sbom.json myregistry/myapp:latest
```

## A practical rollout strategy

- Start with one product line and one pipeline template.
- Standardize SBOM format and naming conventions early.
- Attach SBOM metadata to release artifacts in your registry.
- Define owners for vulnerability triage and remediation SLAs.
- Track "time to identify impacted artifacts" as a KPI.

The target state is simple to describe: any time a vulnerability is published, you can identify impact, decide action, and ship remediation quickly with proof.

## Final take

The CRA is not just another regulation document to archive in a compliance folder. It is a forcing function that aligns legal requirements with engineering reality: secure design, transparent supply chain, fast response, long-term maintenance.

And that is why SBOM and DevOps are now joined at the hip. If your delivery system can produce evidence continuously, CRA becomes manageable. If it cannot, every release increases organizational risk.

*References:*

- [EU CRA regulation text (EUR-Lex)](https://eur-lex.europa.eu/eli/reg/2024/2847/oj#art_13)
- [CSIRTs network / coordinated vulnerability disclosure](https://csirtsnetwork.eu/homepage?tab=cvd)
- [SBOM practical guide (Stephane Robert)](https://blog.stephane-robert.info/docs/securiser/supply-chain/sbom/)

*Context note:* SBOM definition and structure references were validated with sources from SPDX and Syft documentation.
