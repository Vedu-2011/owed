# Owed day 1 — Owed 2 — CLAIM + LOOK (lane claude-b) — Claude Code — $0
Planner, Sat Dec 5, 2026, 2:40 PM PT. First read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and follow it.
Your folder: ~/Hackathons/_worktrees/build-4-all--claude-b (empty until BOARD says "owed lanes ready"; draft in ~/Hackathons/_data/owed/claude-b/).
GOAL: the exact, sourced steps a charity or PTA follows to claim its money for free, a /claim page that says them simply,
and the design plan the whole site follows.

1. RESEARCH (no repo needed, start now). Open the State Controller's official pages yourself (start from the links in
   docs/SOURCES.md: Claim Filing Instructions, claimit.ca.gov, the law PDF). Find out for a BUSINESS / NONPROFIT owner: who may
   sign, what papers are asked for, how to file (online or paper), cost (free), how long it takes, what to do if the address moved.
   Quote at most one short line per page; everything else in your own words, each fact with its link and the date you opened it.
   Write docs/CLAIM.md. Add each new page to docs/SOURCES.md. If a page can't be read, say so — never guess a step.
   CHECK: every sentence in CLAIM.md traces to a link listed in SOURCES.md.
2. DESIGN PLAN: docs/design/PLAN.md — one look for Owed: type, colors (good contrast), spacing, how money and the three tiers
   (Confirmed / Likely / Can't tell) look, phone-first, no hairline borders, no AI-sounding words. Short, with 3–4 tiny examples.
   Post one BOARD line to the lead: "design plan ready" with the file path (the lead applies it on day 2).
3. /claim PAGE (after "owed lanes ready"): app/claim + components/claim: 3 plain steps from CLAIM.md, a "what you'll need" list,
   the big link to the State's own site, the rules-file footer line. Sixth-grade words. Spanish comes later.
   CHECK: tests/claim (renders, every link is an https link from SOURCES.md), screenshots 375 + 1440, axe 0 serious/critical.
4. GATE from the rules file, merge into next. Handoff.
DONE WHEN: CLAIM.md + SOURCES.md entries · design PLAN.md · /claim on next · handoff.
