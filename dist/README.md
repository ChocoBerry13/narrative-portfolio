# Narrative Portfolio V2.2

The deployable site is in `dist/`. It is buildless HTML, CSS and JavaScript. Open it with any static HTTP server pointed at `dist`.

- `dist/index.html` has the seven scenes and `dist/study/` has the independent case pages.
- `dist/stage.js` maps a desktop wheel gesture to one scene. It keeps the header and dock fixed, permits a one-entry queue, and lets long content scroll before a scene change. Reduced motion and short or narrow windows use ordinary reading.
- `dist/source.html` is the existing public V1 reading copy. `dist/cases.html` preserves the earlier case address.
- `.openai/hosting.json` identifies the existing hosting project. Hosting credentials and the user's source video, recordings, and private source documents are supplied separately when needed.
