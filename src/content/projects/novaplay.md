---
title: NovaPlay
summary: "A desktop media player with its own browser and torrent client, so finding, downloading and watching happen in one app."
start: 2026-02-01
end: 2026-03-01
stack: [Python, PyQt6, LibVLC, QtWebEngine, libtorrent]
repo: https://github.com/Aryan-Bodhe/NovaPlay
art: pieces
carousel: true
---

## Playback
Video plays through the LibVLC engine inside a PyQt6 interface, with hardware acceleration, a choice of audio tracks, and subtitles you can bring into sync.

## Finding things
An embedded Chromium browser (QtWebEngine), with bookmarks, lets you find media without leaving the app.

## Downloading
A background downloader and a torrent client built on libtorrent track every transfer in real time, at speeds close to µTorrent’s. If libtorrent isn’t installed, NovaPlay still runs; only torrents are switched off. This page’s artwork is a torrent as the client sees it: pieces it has, pieces arriving, pieces still to&nbsp;come.

## Your library
A file system manager pins folders, indexes them and watches them through cache folders, so the library updates itself when new files arrive.

## What’s next
Models to generate subtitles in any language, to sharpen low-resolution video, and to separate vocals from background audio, with a slider for each.

## Try it
On Linux, from a clone of the repository:

```sh
./packaging/linux/install.sh
novaplay
```
