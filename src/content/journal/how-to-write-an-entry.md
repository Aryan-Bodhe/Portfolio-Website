---
title: How to write an entry
date: 2026-12-16
place: Hyderabad
summary: "A template, not an entry: copy this file, give it a new name, and write. It stays a draft, so it never appears on the live site."
draft: true
---

Each entry is one Markdown file in `src/content/journal/`. The file name becomes the address: `first-week-at-expedia.md` is read at `/journal/first-week-at-expedia`.

## The top of the file
- **title** says what happened, in sentence case. Not a teaser.
- **date** is the day it happened, or the day you wrote it, as `2026-07-14`. Entries are listed newest first, under their year.
- **place** is optional: where you were, in a few words.
- **summary** is one or two sentences, shown under the title in the list.
- **draft: true** keeps an entry off the live site while you work on it. Remove the line, or set it to `false`, to publish.
- **cover** is optional: a photo at the top, as `cover: { src: ./photos/name.jpg, alt: "What the photo shows" }`, with the photo saved next to the entry.

## The writing
Write the way you’d tell it to a friend over dinner. Paragraphs, the odd heading if an entry runs long, a quote when someone said something worth keeping. The page sets it in one comfortable column; you don’t need to do anything to make it look right.

To see drafts while you write, run `make dev` and open `/journal`. `make drafts` builds the site with drafts included, to check one exactly as it will look.

The Journal link appears in the header once one entry is published.
