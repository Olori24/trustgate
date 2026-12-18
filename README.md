# TrustGate: human-approved trust for the open agentic web

Built for the **Cognizant Open Agentic Web Challenge** (Devpost; submissions
close 11 January 2027, 16:00 UTC / 17:00 WAT). New project built 12 Dec 2026,
inside the submission window (from 11 Nov 2026). AI-assisted development is
disclosed; the entrant explains the project in his own voice in the demo video.

## Problem
The agentic web lets one site load another site's agents into the caller's
browser. Discovery without trust is how users get hurt: a peer network can
declare write actions, leak private context (`sly_data`), omit schemas, or run
unbounded, and nothing in the manifest stops a caller from trusting it.

## What it does
A four-agent network runs **entirely in the browser** (deterministic runtime,
no LLM key required, zero network calls):
1. `trust_gate` (front agent) receives a peer agent-network definition.
2. `risk_scorer` scores it 0 to 100 with a plain-language reason per point:
   invalid graph, missing front agent/description, private context not
   deny-by-default or fields shared across the boundary, missing execution
   limits, write/irreversible actions, missing input schemas/instructions,
   external peer/MCP references, credential-like fields.
3. `approval_clerk` creates an approval packet (allow-peer-readonly /
   escalate-review / reject-peer). **Propose only: `executed:false` always.**
   A named human must approve or reject; anonymous decisions are refused.
4. `auditor` hash-chains every scan, proposal and decision (tamper-evident).

## Spec conformance (MVP Profile 0.3)
- `public/agent-manifest.json`: site manifest: network, front agent,
  definition/runtime locations, peer policy (consent required, private
  context deny-by-default), inference policy (deterministic default, optional
  visitor BYOK kept only in the tab and sent only to the endpoint the
  visitor chooses).
- `public/agent-network.json`: resolved, data-only JSON network definition
  (Neuro SAN data model: metadata, tools with function/instructions/tools,
  private-context rules, execution limits). No includes or substitutions.
- `public/runtime.js`: browser runtime: parse/validate (duplicate/missing
  references, invalid front agent rejected), bounded execution, delegation
  trace, fail-closed on writes (there is no execution path at all).
- `public/index.html`: interface for users/agents; server sends CORS `*`
  so other origins can fetch the public artifacts.
- Honest limit: no live peer site is contacted or loaded in this build.
  The deterministic scorer is the product, not a mock of one. Optional BYOK
  explanation is wired in the page: a visitor may enter their own key,
  model and OpenAI-compatible endpoint, and their browser calls that
  endpoint directly with only the risk result and reasons. The key is kept
  only in the tab and is never stored. Otari is not used, so no Otari
  email/feedback is submitted.

## Run
```bash
npm test    # 11 tests, no network, no dependencies
npm start   # http://localhost:4174
```
Live: https://olori24.github.io/trustgate/ (verified 13 Dec 2026, with agent-manifest.json, agent-network.json and runtime.js at the site root).

Demo: load risky sample, Run, 100/100 do-not-trust with reasons → try
approving without a name (refused), then reject as a named human:
`executed:false`, audit chain valid. Then load the safe sample.

## Reuse note
The approval-packet/audit pattern is adapted from the builder's own earlier
TailGuard prototype (cancelled entry, never submitted); all code here is new
for this challenge and the domain (agent-network trust) is different.
MIT licence.
