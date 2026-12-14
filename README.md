# Soccer Career — Web Edition

The browser version of **Soccer Career**, the Premier League manager
game: pick one of 20 clubs, manage your squad, play 3D matches,
work the transfer market and chase the title — player vs AI, each
visitor runs their own career.

**Play it here:** https://andreirugina.github.io/soccer-career-web/

Your career is saved in your browser's local storage, so it is still
there when you come back on the same browser.

## Notes for the curious

- Same codebase as the Android app: the match engine and the whole
  career shell are shared Java/libGDX code, compiled to JavaScript
  with GWT.
- The game's binary assets (PNG textures, `animdata.bin`) are stored
  in this repo as base64 text files (`*.b64`), because the upload
  channel used to publish the site only carries text. `sw.js` is a
  small service worker that decodes them on the fly in your browser,
  so the game loads exactly as if the real binaries had been served.
  First visit: the page reloads once when the worker takes control.
