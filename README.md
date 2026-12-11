# utils

Small tools that don't belong in a product repo. [ixamal](https://github.com/ixamal) · [alkalurops.org](https://www.alkalurops.org)

**Apache-2.0.** See [LICENSE](LICENSE). If a file is sourced from work that requires the Open Game License, that file is OGL and says so at the top. The rest of the repo stays Apache.

## Photoshop — export layers to PNG

[`photoshop/Export Layers to PNG.jsx`](photoshop/Export%20Layers%20to%20PNG.jsx)

Open a saved document so it is the frontmost one, then **File → Scripts → Browse…** and point at the script in this repo. No install and no Photoshop restart are required to try it; restart only after copying into `Presets/Scripts` (see below).

**Tested** manually in Photoshop (Dec 2026): Browse on a saved document → visible layers only (hidden layers and layers in hidden groups skipped), `_layers` PNGs match names, transparency preserved, PSD unchanged.

It writes one PNG per layer into a subfolder next to the document. The folder is the document name plus `_layers`. Each file is the layer name plus `.png`.

```text
Poster.psd
Poster_layers/
  Sky.png
  Title.png
```

- PNG-24, transparency kept
- Full canvas, so the layers still line up
- Layers inside groups are included. A group row is not its own file
- Only layers visible on the open document (eye icon on, including parent groups)
- Adjustment layers are skipped
- A repeated layer name becomes `Name_2.png`
- Running it again overwrites those PNGs
- The open file is left as it was. Export runs on a duplicate that is thrown away

### Install on the Scripts menu (optional)

Copy `Export Layers to PNG.jsx` into Photoshop’s `Presets/Scripts` folder (on macOS, typically `/Applications/Adobe Photoshop 20xx/Presets/Scripts/`), then restart Photoshop. The menu label is the filename.

While iterating, keep using **Browse…** on the file in `~/github/ixamal/utils/photoshop/`; edits on disk are picked up on each run.
