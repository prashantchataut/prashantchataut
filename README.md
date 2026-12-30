<a href="https://knowprashant.vercel.app"><img src="assets/readme/sky.webp" width="100%" alt="A small red plane writes Prashant in smoke across a blue sky."></a>

I'm Prashant Chataut. I build AI models and apps. If you open [my site](https://knowprashant.vercel.app) and write a word in the sky, a model I built will try to read it.

[Email](mailto:prashantchataut8@gmail.com) · [Instagram](https://instagram.com/prashantchataut_)

<br>

<a href="https://ai.consicalabs.com/playground/?model=glyph"><img src="assets/readme/glyph.webp" width="100%" alt="Glyph OCR. The handwritten words “can you read this?” stand up off a sheet of paper as printed letters."></a>

Give it a photo of a page and it types out what's written there, in Nepali or English, printed or by hand. The model is 9 MB and runs in your browser. I built it with Nikit Hamal at Consica Labs.

[Try it in the playground](https://ai.consicalabs.com/playground/?model=glyph) · [Model card](https://huggingface.co/NikitHamal/glyph-ocr) · [Source](https://github.com/prashantchataut/ocr)

<br>

<a href="https://github.com/prashantchataut/Kairos"><img src="assets/readme/kairos.webp" width="100%" alt="Kairos. A sealed letter floats out of a blue mailbox."></a>

An Android app that gives you one word and one quote a day. Tell it a word was too easy and the next ones get harder. It also keeps letters you write to yourself, sealed until the day you choose.

[Watch the film](https://drive.google.com/file/d/1_NoA7pZXYgWQ87At6mw-GQxNafWlFywB/view?usp=sharing) · [Source](https://github.com/prashantchataut/Kairos)

<br>

<a href="https://prashantchataut.github.io/apex-llm-android/"><img src="assets/readme/apex.webp" width="100%" alt="Apex LLM. A chat bubble, a document and a slide come out of a phone."></a>

Runs language models on an Android phone, even in airplane mode. Ask for a PDF or a slide deck and you get the file. The part that runs the models is Rust.

[Website](https://prashantchataut.github.io/apex-llm-android/) · [Download](https://github.com/prashantchataut/apex-llm-android/releases/latest) · [Source](https://github.com/prashantchataut/apex-llm-android)

<br>

<a href="https://prashantchataut.github.io/Luminos/"><img src="assets/readme/luminos.webp" width="100%" alt="Luminos. A floating island builds itself out of blocks and lights its lamps."></a>

A Minecraft launcher for Windows, written in Rust. You can install mods from Modrinth, drag the HUD to where you want it, and try on skins and capes before you play.

[Website](https://prashantchataut.github.io/Luminos/) · [Source](https://github.com/prashantchataut/Luminos)

<br>

<a href="https://github.com/prashantchataut/Retra"><img src="assets/readme/retra.webp" width="100%" alt="Retra. Mochi, a round pink fruit, bounces on a lilac handheld."></a>

A Game Boy Advance emulator for Android. I wrote the emulator core in C++, and a game to go with it called Mochi Hop. The pink one is Mochi. It isn't finished yet.

[Source](https://github.com/prashantchataut/Retra)

<br>

<a href="https://nebians.consica.com.np/"><img src="assets/readme/nebians.webp" width="100%" alt="NEBians. A stack of coloured books hops, and a page turns."></a>

Notes, textbooks, past papers and a forum for students and their teachers, on the web and on Android. I'm one of its developers.

[Website](https://nebians.consica.com.np/) · [Google Play](https://play.google.com/store/apps/details?id=com.neb.ians)

<br>

<a href="https://www.glamonepal.com/"><img src="assets/readme/glamo.webp" width="100%" alt="Glamo Nepal. Three lipsticks twist up and down in turn."></a>

A cosmetics shop. I built their online store, the till at their counter, and the admin they run both from.

[Website](https://www.glamonepal.com/)

<br>

### This repo

The source of [knowprashant.vercel.app](https://knowprashant.vercel.app), in Next.js and TypeScript. Every object is modelled and animated in Blender by [`art/scenes.py`](art/scenes.py), then encoded by [`art/film.py`](art/film.py). The browser cuts out the background, so the films sit on the page's own colour.

```bash
npm install
npm run dev
```
