---
title: Making this site
date: 2026-12-20
summary: "I built this site in five days with an AI coding agent, and spent most of them deciding what it shouldn’t look like."
cover:
  src: ./making-this-site/cover.jpg
  alt: "Lucy’s art from this site: a spiral of arcs, solid and dotted, round a white centre, with one yellow ring where a step waits for approval."
postcard: { line: "Five days on", word: "This site" }
---

It started on a Tuesday night in December, with an empty folder and a mildly embarrassing thought: the page that says the most about me online is a LinkedIn profile. LinkedIn chose how it looks, and it sits next to an ad.

I wanted a place of my own, where someone thinking of hiring me, or of having me build their agent, could see what I’ve actually made. Building AI agents is what I do, so it felt right to build the site with one: Claude Code, Anthropic’s coding agent, working in my terminal while I directed.

## A brief made of things not to do

My one hard requirement was that it must not look AI-made. You’ve seen that look even if you’ve never named it: a soft gradient, the same rounded card repeated down the page, a headline that says “Hi, I’m X” beside a waving hand, numbers that count up as you scroll. Left to its own taste, an agent drifts there, because so much of the web it learned from looks like that.

So before the site had a single page, we wrote the rules down: a design document listing every tell we could think of, from tech-logo marquees to emoji used as icons, and the craft the site has to show instead. The canvas is black, the type is white, and there is one colour.

That colour is a yellow, and it means exactly one thing here: something is waiting on a person. In an agent, that’s the moment it stops and asks before doing anything that matters, and most of the agents I build have one.

## Treating the agent like a system

I treated the agent the way I’d treat any system I put in front of people. It reads a rules file at the start of every session and updates a handoff document at the end, so each session picks up where the last one stopped. Every change gets its own branch and pull request, and I’m the one who merges. Nothing reached me before it had passed a build and nearly 150 browser tests at phone and desktop sizes, with screenshots attached.

Then there was the part I’d recommend to anyone: a blind critic. A fresh agent, with none of our context, gets only the screenshots and a brief: you’re a senior product designer, tell me what looks AI-generated or unfinished. It sees only what a visitor would.

The first verdicts stung a little. Round four came back “mostly designer-made”, with the console on the home page pulling it toward an AI template. A row of timing bars I liked was called “decoration posing as data”. The critic was right: with no axis, the bars meant nothing. They went.

By round nine it was calling the site designer-made, and it had started to disagree with itself. On short phones, round nine said the cropped hero art “reads as a cropping accident”. Round eight had called the whole, smaller drawing “a postage stamp” and asked for exactly that crop. Round seven had said no art at all “looks like an image failed to load”. Each round was right on its own terms, and no option could please all three. No critic could settle that, so we stopped the loop and I made the remaining calls myself.

## What made the cut

On the home page there’s a console where an agent answers questions about my work. It’s scripted, and it says so: each question plays back the agent’s tool calls and its answer, built only from facts on this site. Ask whether I can build an agent for your team, and it ends by asking to book a call, then waits for you.

![The console on the home page after the question “Can he build an agent for my team?”: three scripted tool calls, the answer “Yes. He shipped one to production for a team of on-call engineers, and takes on freelance builds.”, and a last step, book_call, marked with a yellow ring and waiting for approval, with buttons to approve and book or to copy the email address.](./making-this-site/ask-console.png "The console on the home page, after “Can he build an agent for my team?”")

For a while, the hero was going to show short AI-made clips of me in made-up scenes, such as paper planes in my room waiting for my signal. We got as far as the stills. Then I parked them. Every drawing here comes from my real work, and those were invented pictures of me. On a page that replaces LinkedIn, being believable counts for more than spectacle.

## Going live, and handing it to friends

It went live on the third day, at aryanbodhe.com, and I sent it to two friends. One of them clicked Email in the footer, and nothing happened. A mail link only works if a mail app is set up, and most people who read their mail in a browser never set one up. Now it copies the address and says “Copied”. Between them, they also spotted that the header and the floating dock at the bottom were saying the same things twice. No test would have caught either, and both were obvious the moment somebody else used the site.

## The sky over this journal

This journal opens under a real night sky: the view north from Rohtang Pass at half past midnight on 11 May 2024, when the strongest solar storm in twenty years pushed the northern lights as far south as Ladakh. The ridgelines come from elevation data, and the stars from a star catalogue, placed where they stood that night. Only the aurora is imagined.

## What stayed mine

So how much of this did the agent do? Most of the typing. It wrote the code, ran the checks, took the screenshots and never once tired of moving a caption four pixels.

The decisions were mine. Once, asked to change how the project list scrolled, it redesigned the page while it was there. It looked fine. I put it back, and we added a rule: a request about behaviour changes behaviour, nothing else. When a dimmer skyline was tried here so the words would stand out more, I kept the bright one, because that outline is the look.

Five days in, there have been twenty-two pull requests and ninety-one rounds of screenshots, and the site will keep changing. This journal is where I’ll write about the rest of life, the parts that don’t fit in a case study.

On this site, yellow means something is waiting on a person. For most of these five days, that person was me.
