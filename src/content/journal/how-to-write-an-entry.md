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
- **cover** is the photo on the front of the entry’s postcard in the list, as `cover: { src: ./photos/name.jpg, alt: "What the photo shows" }`, with the photo saved next to the entry. Add `position: "50% 30%"` if the crop cuts off what matters (across, then down). Without a cover the card is plain dark.
- **signoff** is the closing line at the very end, over your signature: “Until next time,” unless you write another, as `signoff: "More soon,"`. Others that work: “Talk soon,”, “Take care,”, “Till then,”, “Cheers,”, “Signing off,”.
- **postcard** is the words across the card’s front: a line in handwriting, then a word or two in big letters. It says “Greetings from” and the place unless you give it your own, as `postcard: { line: "Late nights at", word: "The desk" }`. Keep the big word short: the longer it is, the smaller the letters.

## The writing
Write the way you’d tell it to a friend over dinner. Paragraphs, the odd heading if an entry runs long, a quote when someone said something worth keeping. The page sets it in one comfortable column, numbers the headings and starts the first paragraph with a drop cap; you don’t need to do anything to make it look right.

## Pictures
Put a picture on a line of its own: `![What it shows](./photos/name.jpg)`. Add a caption in quotes after the file name, and it’s printed under the picture: `![What it shows](./photos/name.jpg "The caption")`. Screenshots go in like this.

A photo of people, the kind you’d keep, can be a polaroid instead: start its caption with “Polaroid:”, as `![Who and where](./photos/us.jpg "Polaroid: Manali, with the gang")`, and it’s held in the white frame with the caption written on it, out in the margin beside the paragraph after it. Polaroids take turns, right then left; write “Polaroid left:” or “Polaroid right:” to choose. Never put a screenshot in one.

![A photo from the About section, here only to show how a polaroid looks](../../assets/photos/mountains.jpg "Polaroid: a caption in your own hand")

Keep a polaroid’s caption to a few words: it has to fit on the frame’s foot. On a phone the polaroid sits between paragraphs instead, and on a tablet the words flow round it.

To see drafts while you write, run `make dev` and open `/journal`. `make drafts` builds the site with drafts included, to check one exactly as it will look.

The Journal link appears in the header once one entry is published.
