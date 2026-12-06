# DreamGame

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

Describe a game in one sentence and get a playable browser game. A Pollinations **text** model
writes one self-contained HTML file; it runs in a sandboxed iframe.

Live: **https://mhmdrizki803-boop.github.io/dreamgame/**

Built for the [#20021 quest](https://github.com/pollinations/pollinations/issues/20021).

![DreamGame screenshot](screenshot.png)

## How it works

- `<polli-connect budget="5" expiry="7" models="text" hide-buy-pollen>` is the documented
  Pollinations Connect drop-in button. The visitor authorises the app and spends from their own
  pollen balance; `app.js` reads the scoped key from `widget.apiKey` and never asks for a pasted key.
- *Make my game* sends the prompt to `gen.pollinations.ai/v1/chat/completions` with a system prompt
  that asks for one complete, self-contained HTML document: canvas, `requestAnimationFrame`,
  keyboard (arrows / WASD) and pointer/touch controls, score, restart, no external assets, no
  network, no `localStorage`.
- The answer is stripped of code fences and written to `<iframe sandbox="allow-scripts">`. The game
  cannot reach the parent page or the network.
- The preview starts with a small built-in *Catch the stars* demo, so the page is playable before
  the first generation.

## Files

```
index.html      the page, the prompt, the Connect widget, the preview iframe
app.js          the text-model call, HTML cleanup, demo game, UI state
style.css       layout and theme
screenshot.png  the app with a generated game
```

## Run locally

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

No build step. The Connect widget and the API are loaded over HTTPS.

## License

MIT.
