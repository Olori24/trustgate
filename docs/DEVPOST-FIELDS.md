# Devpost fields — TrustGate (Cognizant Open Agentic Web Challenge)

Deadline: 11 January 2027, 17:00 WAT. Official:
https://cognizant-agenticweb.devpost.com/

## Project name
TrustGate

## Tagline
Human-approved trust for the open agentic web — peer agent networks scored
with reasons, approved by a named human, executed by no one.

## Built with
JavaScript, HTML, CSS, Node.js (tests/local server), Neuro SAN agent-network
data model, MVP Profile 0.3 agent manifest

## Links to enter
- Public site URL: [HOSTED URL — fill after free hosting deploy]
- Code repository: https://github.com/Olori24/trustgate
- Demo video (YouTube, under 2 minutes, Bolaji's own voice): [fill after recording]

## Description (paste-ready; edit into your own words)
TrustGate is a human-approved trust gate for the open agentic web. As agent
sites learn to discover and load each other's networks, discovery without
trust is the risk. TrustGate publishes a conforming agent-manifest.json and a
resolved data-only agent-network.json, and runs its four-agent network
(trust_gate, risk_scorer, approval_clerk, auditor) entirely in the browser
with a deterministic runtime — no LLM key required, zero network calls. Paste
any peer network definition and it is validated and scored 0-100 with a
plain-language reason for every point: write actions, private context that is
not deny-by-default, shared sly_data fields, missing schemas, unbounded
execution, external references. The result is an approval packet that a named
human must approve or reject; anonymous decisions are refused and TrustGate
itself executes nothing (executed:false always). Every scan, proposal and
decision is hash-chained in a tamper-evident audit log. Built with AI
assistance, disclosed here; demo narrated by the entrant.

## Honest limits to state if asked
- No live peer site is contacted or loaded; the deterministic scorer is the
  product, not a mock of one.
- No LLM inference is wired; optional BYOK is declared in the manifest and
  never stored or sent.
- Otari is not used, so no Otari fields/email are submitted.

## Submission checklist
- [ ] Registered on Devpost (Join Hackathon) — Bolaji
- [ ] Hosted public URL live and verified (risky + safe samples) — Bolaji approves host
- [ ] Demo video recorded in Bolaji's own voice, under 2 minutes, public on YouTube
- [ ] Screenshots captured from hosted site
- [ ] Description pasted and edited into Bolaji's own words
- [ ] AI-assisted development disclosed
- [ ] Submitted before 11 Jan 2027, 17:00 WAT; site kept live through judging (18 Jan)
