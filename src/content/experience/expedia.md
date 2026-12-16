---
org: Expedia Group
role: Data Engineering Intern
start: 2026-05-01
end: 2026-07-01
summary: "In a team of three interns, I led the design of COMET and built most of it: an AI agent that on-call engineers use to triage pipeline incidents from Slack."
---

- It handles 106 Airflow pipelines at about $0.10 a request, and answers in 15&nbsp;s at the median and 24&nbsp;s at the 99th&nbsp;percentile, as measured in LangSmith.
- Behind it are 20+ tools that read Airflow state and data-quality results, and two MCP servers, one for SQL database queries and one for Datadog metrics. Its write actions are guarded.
- Incident triage time fell by 20%, with strong adoption and positive feedback from production users.
- I also added real-time file status to all 106 pipelines, so on-call engineers and stakeholders can see where each file&nbsp;is.
- My manager’s review singled out how I framed the problem, laid out design options with their trade-offs, led the team, and put guardrails around the agent’s security and the quality of its answers.
