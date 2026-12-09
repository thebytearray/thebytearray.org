---
title: 'How to compress a video on Android without uploading it'
date: 2026-12-09
author: Tamim
description: 'Make a video smaller on your Android phone with Convertit Pro, offline. The file never leaves your phone, and HDR can be kept.'
tags: ['Convertit', 'Guides']
---

To compress a video on Android without uploading it, use an app that does the work on the phone itself. [Convertit Pro](/apps/convertit-pro/) does this: it compresses videos with H.264, H.265, VP9 or AV1, and the app has no permission to use the internet, so your video cannot be sent anywhere.

Convertit Pro is a paid app (one purchase on Google Play, no subscription, no ads). It runs on Android 7.0 and newer.

## The short version

1. Open Convertit Pro, tap **Open tools**, then **Compress video**.
2. Pick one video or several.
3. Leave the defaults (H.264, MP4, Medium) and tap **Compress**.

The compressed copy is saved to Movies/Convertit Pro. Your original is not changed. The work runs in the background with a progress notification, so you can leave the app.

## Why compress on the phone

Online compressors need your video uploaded first. That is slow on a mobile connection, and the file ends up on someone else's server. Compressing on the phone avoids both. It also works with no signal.

## Which setting makes the file smaller

The **Compression** row is the main choice:

- **Small**: width and height divided by 3, lower quality. A 1080×1920 video becomes 360×640. The smallest file.
- **Medium**: width and height divided by 2. The default, and a good balance.
- **Large**: keeps the full resolution and only compresses the picture. The closest to the original.
- **Custom**: you choose the resolution, quality and frame rate.
- **Lossy Compression (Faster)**: you set the exact size and bitrate.

**Output resolution**, under the format row, shows the size you will get before you start.

## Which codec to pick

- **H.264**: plays everywhere and encodes quickly. The default.
- **H.265 (HEVC)**: about the same quality in a noticeably smaller file. Plays on most phones, TVs and computers made in the last few years. It only shows if your phone has an H.265 encoder, which most phones from Android 10 onwards do.
- **VP9**: an open codec from Google. Smaller files than H.264, but it encodes on the CPU, which is slow.
- **AV1**: the smallest files for the quality, and the slowest to encode. Phones with an AV1 hardware encoder are much faster. Older devices may not play AV1.

## Recipes

- **Send it in a messaging app**: Medium, H.264, MP4. Plays on every phone.
- **Free up storage but stay sharp**: Large, H.265, MP4. Same resolution, much smaller file.
- **Smallest file possible**: Small, AV1. Check that wherever you will play it supports AV1.
- **Keep the HDR look of a phone video**: H.265, MP4, Preserve HDR on.

## Does it keep HDR

Yes. **Preserve HDR** keeps HDR10 or HLG colour and 10-bit depth with H.265 in MP4 on phones that support HDR encoding, and with VP9 and AV1. **Preserve HDR10+** keeps the per-frame HDR10+ brightness data too. Dolby Vision is saved as H.265 with standard HDR, not as Dolby Vision.

## Good to know

- Some videos are already well compressed. If the result is bigger than the original, the app still saves it and tells you, so you can keep whichever you like.
- If there is not enough free space, the app tells you how much it needs.
- If your phone's encoder cannot handle the settings you picked, the app falls back to settings it can and tells you what it changed.

For every setting on the screen, see [How the video compressor in Convertit Pro works](/guides/convertit-pro-video-compressor-guide/). If you need audio conversion only, the free [Convertit](/apps/convertit/) does that. [Compare the two apps](/apps/compare/).

Tamim<br />
Director, The Byte Array
