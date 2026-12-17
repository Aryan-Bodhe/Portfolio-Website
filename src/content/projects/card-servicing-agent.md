---
title: Card servicing agent
summary: "A design for an agent that settles routine credit-card requests on its own and hands the risky ones to a person, with the whole conversation and a record of every step."
order: 6
start: 2026-07-01
end: 2026-07-01
stack: [Python, LangGraph, Temporal, FastAPI, LangSmith, Redis, Amazon S3, Kubernetes]
art: handoff
soon: true
---

I designed it for the American Express hackathon. A card member asks for something routine, such as a fee reversal, a higher credit limit or a replacement card, and the agent settles it then and there, writing every decision to a log that can’t be edited. Anything risky goes to a human expert, with the whole conversation attached.

## Coming soon
The full write-up, with the architecture and how the agent decides when to hand over, is on its way.
