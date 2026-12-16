---
title: Lucy
summary: "A coding agent for the terminal. It plans, edits code and runs tools, and it asks before anything risky."
order: 1
start: 2026-01-01
end: 2026-04-01
stack: [Python, Strands Agents, LangGraph, LangSmith, OpenAI API]
repo: https://github.com/Aryan-Bodhe/Lucy
art: spans
---

## What it is
Lucy is an AI coding copilot that lives in your terminal. You describe a change; it plans the work, reads the repository, edits code and runs commands, showing each step as it happens. Anything sensitive waits for your approval. Version&nbsp;1.0 runs on GPT-5.4-mini.

## How it’s built
- The agent runtime sits on Strands and LangGraph: planning, tool orchestration, and context management that knows the shape of the repository.
- Reasoning, execution, the terminal interface and the tools are separate modules, so a new tool or workflow plugs in without touching the rest. Capabilities ship as Agent&nbsp;Skills.
- A run survives failure: it checkpoints, retries, recovers, and carries on without a tool that has failed rather than giving up on the task.

## In the terminal
Progress streams live while tools run, command history persists between sessions, and approval gates hold sensitive operations until you say yes. API keys live in your operating system’s keychain, not in a plain file.

## Tracing
Tracing to LangSmith is optional and off by default. Each session appears as one thread, with its model calls, tool calls and token use. Lucy ignores `LANGSMITH_*` environment variables, so credentials exported for another project can never redirect its traces, and it tells you on screen whenever a session is being traced.

## Try it
Needs Python 3.12 or newer and an OpenAI API key.

```sh
pipx install git+https://github.com/aryan-bodhe/lucy.git
lucy login
lucy
```
