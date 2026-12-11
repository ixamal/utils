#target photoshop

/*
 * Export Layers to PNG
 *
 * Export every visible content layer of the frontmost document as a PNG-24
 * with transparency, into a folder next to that document:
 *
 *   <document folder>/<document name>_layers/<layer name>.png
 *
 * The open document is not changed. Work happens on a duplicate that
 * is closed without saving.
 *
 * Copyright 2026 David / ixamal
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

(function () {
    var ADJUSTMENT_KIND_NAMES = [
        "BRIGHTNESSCONTRAST",
        "CHANNELMIXER",
        "COLORBALANCE",
        "CURVES",
        "EXPOSURE",
        "GRADIENTMAP",
        "HUESATURATION",
        "INVERSION",
        "LEVELS",
        "POSTERIZE",
        "SELECTIVECOLOR",
        "THRESHOLD",
        "PHOTOFILTER",
        "BLACKANDWHITE",
        "COLORLOOKUP",
        "VIBRANCE"
    ];

    if (app.documents.length === 0) {
        alert("Open a document first.");
        return;
    }

    var doc = app.activeDocument;
    var docFolder;
    try {
        docFolder = doc.path;
    } catch (e) {
        alert("Save the document first. The PNGs are written next to the file.");
        return;
    }

    var stem = safeName(stripExtension(doc.name));
    var outFolder = new Folder(docFolder.fsName + "/" + stem + "_layers");
    if (!outFolder.exists && !outFolder.create()) {
        alert("Could not create folder:\n" + outFolder.fsName);
        return;
    }

    var previousDialogs = app.displayDialogs;
    app.displayDialogs = DialogModes.NO;

    var dup = null;
    try {
        dup = doc.duplicate();
        prepareDuplicate(dup);

        var adjustmentKinds = collectAdjustmentKinds();
        var layers = [];
        collectArtLayers(dup, layers, adjustmentKinds);
        if (layers.length === 0) {
            alert("No visible layers to export in this document.");
        } else {
            var items = allocateNames(layers);
            var exported = 0;
            var failed = [];

            for (var i = 0; i < items.length; i++) {
                try {
                    hideAll(dup);
                    isolate(items[i].layer);
                    savePng(dup, new File(outFolder.fsName + "/" + items[i].fileName + ".png"));
                    exported++;
                } catch (layerErr) {
                    failed.push(items[i].fileName + " — " + errorText(layerErr));
                }
            }

            var message = "Exported " + exported + " layer" + (exported === 1 ? "" : "s") + " to:\n" + outFolder.fsName;
            if (failed.length) {
                message += "\n\nFailed (" + failed.length + "):\n" + failed.join("\n");
            }
            alert(message);
        }
    } catch (err) {
        alert("Export failed:\n" + errorText(err));
    }

    if (dup) {
        try {
            dup.close(SaveOptions.DONOTSAVECHANGES);
        } catch (closeErr) {}
    }
    app.displayDialogs = previousDialogs;

    function prepareDuplicate(target) {
        if (target.mode != DocumentMode.RGB) {
            target.changeMode(ChangeMode.RGB);
        }
        if (target.bitsPerChannel != BitsPerChannelType.EIGHT) {
            target.bitsPerChannel = BitsPerChannelType.EIGHT;
        }
        try {
            var bg = target.backgroundLayer;
            var bgName = bg.name;
            bg.isBackgroundLayer = false;
            bg.name = bgName;
        } catch (e) {}
    }

    function collectAdjustmentKinds() {
        var kinds = [];
        for (var i = 0; i < ADJUSTMENT_KIND_NAMES.length; i++) {
            try {
                kinds.push(LayerKind[ADJUSTMENT_KIND_NAMES[i]]);
            } catch (e) {}
        }
        return kinds;
    }

    function isAdjustment(layer, kinds) {
        var kind;
        try {
            kind = layer.kind;
        } catch (e) {
            return false;
        }
        for (var i = 0; i < kinds.length; i++) {
            if (kind == kinds[i]) return true;
        }
        return false;
    }

    function isEffectivelyVisible(layer) {
        var node = layer;
        while (node && node.typename != "Document") {
            try {
                if (!node.visible) return false;
            } catch (e) {
                return false;
            }
            node = node.parent;
        }
        return true;
    }

    function collectArtLayers(container, out, kinds) {
        var layers = container.layers;
        for (var i = 0; i < layers.length; i++) {
            var layer = layers[i];
            if (layer.typename == "LayerSet") {
                if (isEffectivelyVisible(layer)) {
                    collectArtLayers(layer, out, kinds);
                }
            } else if (layer.typename == "ArtLayer" && !isAdjustment(layer, kinds) && isEffectivelyVisible(layer)) {
                out.push(layer);
            }
        }
    }

    function hideAll(container) {
        var layers = container.layers;
        for (var i = 0; i < layers.length; i++) {
            var layer = layers[i];
            try {
                layer.visible = false;
            } catch (e) {}
            if (layer.typename == "LayerSet") hideAll(layer);
        }
    }

    // Show this layer and every group that contains it. Drop clipping so a
    // clipped layer still paints when its base layer is hidden.
    function isolate(layer) {
        try {
            if (layer.grouped) layer.grouped = false;
        } catch (e) {}
        var node = layer;
        while (node && node.typename != "Document") {
            try {
                node.visible = true;
            } catch (e2) {}
            node = node.parent;
        }
    }

    function savePng(target, file) {
        if (file.exists) file.remove();
        var web = new ExportOptionsSaveForWeb();
        web.format = SaveDocumentType.PNG;
        web.PNG8 = false;
        web.transparency = true;
        web.interlaced = false;
        web.quality = 100;
        try {
            web.includeProfile = true;
        } catch (e) {}
        try {
            target.exportDocument(file, ExportType.SAVEFORWEB, web);
        } catch (webErr) {
            var png = new PNGSaveOptions();
            png.compression = 6;
            png.interlaced = false;
            target.saveAs(file, png, true, Extension.LOWERCASE);
        }
    }

    function allocateNames(layers) {
        var used = {};
        var items = [];
        for (var i = 0; i < layers.length; i++) {
            var base = safeName(layers[i].name);
            var name = base;
            var key = name.toLowerCase();
            if (used[key]) {
                var n = 2;
                while (used[(base + "_" + n).toLowerCase()]) n++;
                name = base + "_" + n;
                key = name.toLowerCase();
            }
            used[key] = true;
            items.push({ layer: layers[i], fileName: name });
        }
        return items;
    }

    function stripExtension(name) {
        var dot = name.lastIndexOf(".");
        if (dot > 0) return name.substring(0, dot);
        return name;
    }

    function safeName(name) {
        var s = String(name).replace(/^\s+|\s+$/g, "");
        s = s.replace(/[\\\/:\*\?"<>\|]/g, "_");
        s = s.replace(/[\u0000-\u001f]/g, "_");
        s = s.replace(/^\.+/, "_");
        if (!s.length) s = "layer";
        if (s.length > 180) s = s.substring(0, 180);
        return s;
    }

    function errorText(err) {
        if (!err) return "unknown error";
        if (err.message) return err.message;
        return String(err);
    }
})();
