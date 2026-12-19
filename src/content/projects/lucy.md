---
title: Lucy
summary: "A modular coding agent harness for the terminal. It reads and edits code and runs commands, and it asks before anything that can change your machine."
start: 2026-07-01
pinned: true
stack: [Python, Strands Agents, LangSmith, OpenAI API]
repo: https://github.com/Aryan-Bodhe/Lucy
art: loop
carousel: true
---

## What it is
Lucy is a coding agent harness that lives in your terminal. You describe a change; it reads the repository, edits files and runs commands, showing each step as it happens. Anything that can change your machine waits for your yes. Version&nbsp;1.0 runs on GPT-5.4-mini.

## How it’s built
- One agent on Strands Agents with five tools: a file editor, a shell, a Python REPL, the clock, and a hand-off back to you. Further capabilities ship as Agent&nbsp;Skills, so a new workflow plugs in without touching the agent.
- The approval gate is code, not an instruction in the prompt. A hook runs before every tool call, and the editor, the shell and the Python REPL can’t run until you’ve seen the exact command and said yes. A command that needs `sudo` asks you for the password in the terminal.
- Every session keeps its own token count and cost, cached tokens included, so you can see what a task spent.
- The agent, the terminal interface, sessions and the command line are separate modules. 229 tests run offline on every push, on Python 3.12, 3.13 and&nbsp;3.14.

## In the terminal
Progress streams live while tools run, command history persists between sessions, and the approval prompt shows the command before it runs. API keys live in your operating system’s keychain, not in a plain file.

## Tracing
Tracing to LangSmith is optional and off by default. Each session appears as one thread, with its model calls, tool calls and token use. Lucy ignores `LANGSMITH_*` environment variables, so credentials exported for another project can never redirect its traces, and it tells you on screen whenever a session is being traced.

## Try it
Needs Python 3.12 or newer and an OpenAI API key.

```sh
pipx install \
  git+https://github.com/aryan-bodhe/lucy.git
lucy login
lucy
```
