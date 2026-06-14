# 📖 Realistic Page‑Flip Book Reader

A modern, touch‑friendly web application that simulates real book reading – complete with **finger‑dragged page curling** and **synthesized paper‑flip sounds**. No external sound files required; everything is generated live with the Web Audio API.

## ✨ Features

- **Realistic page turning** – drag the corner of a page with your finger or mouse, just like a physical book.
- **Authentic paper sound** – each flip produces a dynamic, natural rustle created with web audio.
- **Responsive & smooth** – adapts perfectly to any screen size (mobile, tablet, desktop).
- **Minimalist design** – warm paper tones, soft shadows, and distraction‑free typography.
- **No dependencies** except jQuery and turn.js (both loaded via CDN). No external audio assets.
- **Ready for GitHub** – well‑structured HTML/CSS/JS files with detailed comments.

## 🚀 How to use

1. Clone or download this repository.
2. Open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge).
3. Start reading:
   - Swipe/drag from the **right edge** of the page to turn forward.
   - Drag from the **left edge** to go back.
   - Or use the **Previous / Next** buttons.
   - Keyboard arrow keys also work.

## 🛠 Customisation

Replace the book content by editing the `bookPagesContent` array inside `script.js`.

Each object expects:

```js
{ title: "Chapter title", body: "<p>Your HTML content here...</p>" }
```

You can add as many pages as you like – the reader will automatically adapt.

## 📁 File structure

```text
realistic-book-reader/
├── index.html      # Main markup
├── style.css       # All visual styling
├── script.js       # Page flip logic + sound synthesis
└── README.md       # This file
```

## 🔊 How the sound works

The script generates a short audio buffer consisting of:

- Filtered random noise (paper crackle)
- Two decaying sine waves (fibre resonance)
- An amplitude envelope that mimics a real page release

The sound is never downloaded – it is created in real time on the user's device.

## 🙌 Credits

- turn.js – for the page‑curl effect
- jQuery – turn.js dependency
- Web Audio API – for dynamic sound generation

## 📄 License

MIT – free to use, modify, and share.

---

Enjoy the tactile pleasure of digital reading.
