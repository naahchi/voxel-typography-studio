# Voxel Type Studio V4

## Fixed in V4
The previous versions placed both front and reverse voxel letters in the same 3D volume. Since voxel letters contain open gaps, the opposite-side text could be seen through those gaps. V4 fixes this by rendering **only one text face at a time**.

- Front: only Front Text is rendered.
- Back: only Back Text is rendered.
- Front ↔ Back: the single visible design rotates 180° in a short 3D flip. At the edge-on midpoint, the visible mesh is swapped to the other text. The two designs are never rendered simultaneously.
- 3D View: perspective view of the currently selected face (starts at Front).

Other features: voxel style, block size/depth, colors, background, auto rotate, ground toggle, zoom, PNG export, responsive layout and touch orbit controls.

## Run locally
Internet is needed to load Three.js from jsDelivr.
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Start `index.html` with Live Server.

Or run `python -m http.server 8000` in the project folder and open `http://localhost:8000`.
Do not open directly using `file://`.

## GitHub Pages
Upload the contents of this folder to the repository root, then enable Settings → Pages → Deploy from a branch → main → /(root).

## Text support
A–Z, 0–9, space, hyphen and period. Up to 12 characters per face.
