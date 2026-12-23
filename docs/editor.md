# Editor

The editor app authors the same effect data the runtime plays. The editor document stores layout. Runtime JSON omits layout.

## Run the editor

```sh
npm install
npm run dev:editor
```

The editor runs at `http://localhost:5174/`. It is a private Vite app under `apps/editor`. Playback of exported configs belongs in the playground. See [authoring.md](authoring.md) for the community authoring steps.

## Documents

An editor document looks like this:

```json
{
  "kind": "particle-editor",
  "version": 1,
  "name": "Fountain",
  "effect": {
    "version": 1,
    "name": "Fountain",
    "nodes": [{ "id": "emitter", "emitter": {} }],
    "links": []
  },
  "layout": [{ "id": "emitter", "x": 120, "y": 120, "label": "Emitter" }]
}
```

Import accepts an editor document, a single-emitter runtime effect, or a graph runtime effect. Export editor writes the authoring document. Export runtime writes a single emitter when the graph has one node and no links. Otherwise it writes graph JSON.

## Canvas

The node canvas has a panel bar with Add emitter, Load preset, Import, Export editor, and Export runtime. The default fit keeps nodes at about 70% of the previous fitted size, leaving space around a single emitter. Each node is an emitter. The left port receives a trigger. The right ports emit birth, death, interval, lifetime, and trigger. Drag from an event port to another emitter's input to create that event link. Select a node or a link to edit it in the inspector. Backspace or Delete removes the selection. The graph always keeps at least one emitter. Cycles are rejected.

Right-click empty canvas to add an emitter at that point, insert a preset, or paste a copied emitter. Right-click a node to copy, duplicate, cut, paste, or delete it. Load preset on the panel bar still replaces the document. A preset chosen from the canvas menu is added to the current graph. Ctrl+C, Ctrl+V, Ctrl+D, and Ctrl+X run the same copy, paste, duplicate, and cut actions when focus is not in a field.

## Inspector

The inspector edits emitter lifetime, rate, burst, max particles, emitter lifetime, and seed. The behavior stack uses the metadata from `registerBehavior`, including custom behaviors registered before the editor loads. Spawn and texture behaviors stay exclusive: adding one replaces the previous behavior in that group. Drag a behavior grip to change its place in the inspector and node list. Built-in playback still compiles behaviors by each type's `order`; list order is stored in JSON and breaks ties when two behaviors share the same compile order.

Assets docks at the bottom of the editor like a footer. It starts collapsed; click the Assets bar to expand or collapse it. The bar stays one thin row. View, upload, and reset float at the bottom-right of the open assets pane. The drop hint floats at the bottom-left and does not reserve a footer row. Drag the top edge to change the open height. The default emitter and built-in presets that draw the circle frame list a Texture behavior. Drop an image, a sprite sheet, or a TexturePacker Pixi atlas JSON together with its image onto the editor window, or use Upload. The atlas JSON supplies named frames, including rotated frames. A TexturePacker multi-pack such as `particle-vfx-0` plus `particle-vfx-1` is stitched into one sheet. A drop expands the footer so the new source is visible. Thumbnail and list views show each source with a kind badge on the thumbnail. The name and pixel size share one line; a long name ends with an ellipsis and the size stays visible. Thumbnail cards keep the same height, with the image centered. In thumbnail view, the mouse wheel changes thumbnail size. A sprite sheet thumbnail shows the whole sheet; double-click it to open the frames inside. Frame cards use the same badge and size label. Slice a sheet by columns and rows, then pick frame names on texture behaviors. Runtime JSON still stores only frame names. The host supplies the matching `Texture` instances.

Drag the inspector bar to dock the panel on the left or right. Drag the inner edge to resize it. The default width is the minimum; the panel can grow up to 2.5 times that width. The browser also stores whether the assets footer is collapsed and how tall it is when open.

Link fields cover event, delay, count, probability, interval, lifetime position, trigger name, and inheritance.

## Preview

Preview can stay in a floating window or dock around the node canvas: left, right, top, or bottom. Drag the floating title bar to move it, and drag the corner to resize it. Use the title-bar buttons to dock the preview. When docked, the preview toolbar keeps the same dock buttons, and the inner edge resizes the preview. The inspector stays on the outer edge. Dock buttons float or close the preview. The header Preview button reopens the preview in its last place. The browser stores the last inspector dock and width, preview place, preview size, floating preview position, and assets footer collapse and height, then restores that layout after a reload. The preview toolbar keeps Show gizmos, Graph, Solo, and playback on one row. Preview and Runtime JSON sit on a tab strip attached to the panel content. Graph plays the full effect, including event links. Solo plays only the selected emitter. Runtime JSON shows the same effect data that Export runtime writes. The canvas size is shown in the bottom-left corner, for example `1920×1080`. Zoom with the preview buttons or the mouse wheel. The preview uses the built-in atlas until a local image is uploaded. Loading a built-in preset also loads the `particle-vfx` multi-pack from `apps/editor/public/assets` and stitches both sheets into one atlas so every frame shares a texture source. Dropping `particle-vfx-0` and `particle-vfx-1` together does the same stitch. Click the preview to move the emitter. Spawn gizmos draw the selected emitter shape: a point, rectangle, circle, ring, or burst. Drag the handles to change width, height, radius, or burst angle. The inspector fields update with the gizmo. Clear Show gizmos to hide the overlay.
