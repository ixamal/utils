# utils

Small tools that don't belong in a product repo. [ixamal](https://github.com/ixamal) · [alkalurops.org](https://www.alkalurops.org)

**Apache-2.0.** See [LICENSE](LICENSE). If a file is sourced from work that requires the Open Game License, that file is OGL and says so at the top. The rest of the repo stays Apache.

## Photoshop — export layers to PNG

[`photoshop/Export Layers to PNG.jsx`](photoshop/Export%20Layers%20to%20PNG.jsx)

Open a saved document so it is the frontmost one, then **File → Scripts → Browse…** and run the script.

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
- Hidden layers are exported
- Adjustment layers are skipped
- A repeated layer name becomes `Name_2.png`
- Running it again overwrites those PNGs
- The open file is left as it was. Export runs on a duplicate that is thrown away

To put it on the Scripts menu, copy the file into Photoshop’s `Presets/Scripts` folder and restart Photoshop. The menu label is the filename.
