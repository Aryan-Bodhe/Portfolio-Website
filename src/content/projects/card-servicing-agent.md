---
title: Card servicing agent
summary: "A design for an agent that settles routine credit-card requests on its own and hands the risky ones to a person, with the whole conversation and a record of every step."
start: 2026-08-01
end: 2026-08-01
stack: [Python, LangGraph, Temporal, FastAPI, Presidio, OpenAI API, LangSmith, Redis, Amazon S3, Kubernetes]
art: handoff
design: true
---

## What it is
I designed it for the American Express hackathon: the architecture, the workflows and what it would cost to run, rather than a running system. A card member asks for something routine, such as a fee reversal, a higher credit limit or a replacement card, and the agent settles it then and there. Every step goes on a record no one can edit, and anything risky goes to a person, with the whole conversation&nbsp;attached.

## How a request moves
It runs inside the card member’s signed-&#8288;in website or app session, so it needs no sign-&#8288;in of its own. A request then goes through five steps:
1. **Redact.** Before the model sees a message, Presidio swaps personal details, such as names and card numbers, for placeholders. They go back into the reply on its way out.
2. **Classify.** A classifier checks the request is one of the three kinds it handles; anything else gets a polite no. If details are missing, the agent asks for them.
3. **Fetch.** It gathers what that kind of request needs: for a fee reversal, the payment history and past fees and waivers; for a credit limit, the credit profile and spending patterns; for a new card, the card’s history and a check of the delivery address.
4. **Check.** Policy rules decide whether the card member is eligible and how risky the request is. A high-risk request goes to a person.
5. **Act.** An eligible, low-risk request gets a case ID and is carried out, and the card member is told. An ineligible one is declined, with the reason.

The model holds the conversation but approves nothing. Eligibility and risk are rules written into the workflow, so the same request always gets the same answer, and the answer can be explained. LangGraph and Temporal run it, so a workflow cut off part-way picks up where it stopped instead of starting&nbsp;over.

## When a person takes over
The agent passes the case to one of the bank’s experts when:
- the card member asks for a person;
- it can’t fetch the account details it needs;
- their profile sits in a grey area of the policy;
- they keep making similar requests;
- the risk or the amount is high;
- a request marked resolved has left them unhappy.

It tells the card member it’s passing them on, and the conversation goes over as one structured record, so the expert starts where the agent stopped and nobody has to explain twice. A credit limit request arrives like this:

```yaml
tier: Platinum
intent: credit limit increase
current limit: $5,000
requested limit: $10,000
summary: Profile checked, credit
  score healthy. The amount
  flagged it as high risk, so it
  needs a person's approval.
```

## The record
Every model decision, tool call and payload streams to an audit ledger on Amazon&nbsp;S3 in WORM storage (write once, read many: once a record is written, no one can change or delete it). LangSmith traces each run, next to request metrics and the card member’s feedback. Finished conversations are reviewed and indexed in a knowledge base of past&nbsp;cases.

## What it would cost
At 500&nbsp;conversations a day, each about 15,000&nbsp;tokens in and 1,000&nbsp;out, priced on GPT-&#8288;5.4-&#8288;mini ($0.75 per million tokens in, $4.50 per million out), a conversation costs about 1.6&nbsp;cents. That is $7.88 a day, or $236 a month. These are estimates, from token counts I&nbsp;assumed.

## Limits and assumptions
- Each reply has to come back within 3–&#8288;4&nbsp;seconds, or the conversation stops feeling like one.
- A handover waits for an expert to be free, so a card member may wait.
- It runs on Kubernetes and adds copies of itself as load grows; data it reads often and never writes is cached in&nbsp;Redis.
- It assumes the bank’s service APIs exist and that the card member has signed in before the agent&nbsp;starts.
