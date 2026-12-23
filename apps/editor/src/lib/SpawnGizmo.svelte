<script lang="ts">
  import { roundSpawn, type SpawnShape } from "./spawnShape";

  type Handle = "width" | "height" | "radius" | "min" | "max" | "burst";

  let {
    originX,
    originY,
    zoom,
    shape,
    host,
    onChange,
  }: {
    originX: number;
    originY: number;
    zoom: number;
    shape: SpawnShape;
    host: HTMLDivElement | undefined;
    onChange: (shape: SpawnShape) => void;
  } = $props();

  const burstRadius = $derived(
    shape.kind === "burst" ? Math.max(shape.radius, 16) : 0,
  );
  const burstAngle = $derived(
    shape.kind === "burst" ? (shape.startAngle * Math.PI) / 180 : 0,
  );

  function localPoint(event: PointerEvent) {
    if (!host) return { x: 0, y: 0 };
    const rect = host.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left - originX) / Math.max(zoom, 0.001),
      y: (event.clientY - rect.top - originY) / Math.max(zoom, 0.001),
    };
  }

  function drag(event: PointerEvent, handle: Handle) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const onMove = (next: PointerEvent) => {
      const point = localPoint(next);
      if (handle === "width" && shape.kind === "rect")
        onChange({ ...shape, width: roundSpawn(Math.abs(point.x) * 2) });
      if (handle === "height" && shape.kind === "rect")
        onChange({ ...shape, height: roundSpawn(Math.abs(point.y) * 2) });
      if (handle === "radius" && shape.kind === "circle")
        onChange({ kind: "circle", radius: roundSpawn(Math.hypot(point.x, point.y)) });
      if (handle === "min" && shape.kind === "ring") {
        const minRadius = roundSpawn(Math.hypot(point.x, point.y));
        onChange({
          kind: "ring",
          minRadius: Math.min(minRadius, shape.maxRadius),
          maxRadius: shape.maxRadius,
        });
      }
      if (handle === "max" && shape.kind === "ring") {
        const maxRadius = roundSpawn(Math.hypot(point.x, point.y));
        onChange({
          kind: "ring",
          minRadius: shape.minRadius,
          maxRadius: Math.max(maxRadius, shape.minRadius),
        });
      }
      if (handle === "burst" && shape.kind === "burst") {
        onChange({
          kind: "burst",
          radius: roundSpawn(Math.hypot(point.x, point.y)),
          startAngle: Math.round((Math.atan2(point.y, point.x) * 180) / Math.PI),
        });
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }
</script>

<div class="gizmo" style:left="{originX}px" style:top="{originY}px">
  <svg class="guide" aria-hidden="true" width="1" height="1">
    <g transform="scale({zoom})">
      {#if shape.kind === "point"}
        <path d="M-8 0 H8 M0 -8 V8" />
      {:else if shape.kind === "rect"}
        <rect x={-shape.width / 2} y={-shape.height / 2} width={shape.width} height={shape.height} />
      {:else if shape.kind === "circle"}
        <circle r={shape.radius} />
      {:else if shape.kind === "ring"}
        <circle r={shape.minRadius} />
        <circle r={shape.maxRadius} />
      {:else if shape.kind === "burst"}
        <circle r={shape.radius} />
        <path
          d="M0 0 L{Math.cos(burstAngle) * burstRadius} {Math.sin(burstAngle) * burstRadius}"
        />
      {/if}
    </g>
  </svg>
  <span class="origin" title="Emitter origin"></span>
  {#if shape.kind === "rect"}
    <button
      class="handle"
      type="button"
      title="Drag to set width"
      aria-label="Drag to set spawn width"
      style:left="{shape.width * 0.5 * zoom}px"
      style:top="0px"
      onpointerdown={(event) => drag(event, "width")}
    ></button>
    <button
      class="handle"
      type="button"
      title="Drag to set height"
      aria-label="Drag to set spawn height"
      style:left="0px"
      style:top="{shape.height * 0.5 * zoom}px"
      onpointerdown={(event) => drag(event, "height")}
    ></button>
  {:else if shape.kind === "circle"}
    <button
      class="handle"
      type="button"
      title="Drag to set radius"
      aria-label="Drag to set spawn radius"
      style:left="{shape.radius * zoom}px"
      style:top="0px"
      onpointerdown={(event) => drag(event, "radius")}
    ></button>
  {:else if shape.kind === "ring"}
    <button
      class="handle"
      type="button"
      title="Drag to set min radius"
      aria-label="Drag to set spawn min radius"
      style:left="{shape.minRadius * zoom}px"
      style:top="0px"
      onpointerdown={(event) => drag(event, "min")}
    ></button>
    <button
      class="handle outer"
      type="button"
      title="Drag to set max radius"
      aria-label="Drag to set spawn max radius"
      style:left="{shape.maxRadius * zoom}px"
      style:top="0px"
      onpointerdown={(event) => drag(event, "max")}
    ></button>
  {:else if shape.kind === "burst"}
    <button
      class="handle"
      type="button"
      title="Drag to set burst radius and start angle"
      aria-label="Drag to set burst radius and start angle"
      style:left="{Math.cos(burstAngle) * burstRadius * zoom}px"
      style:top="{Math.sin(burstAngle) * burstRadius * zoom}px"
      onpointerdown={(event) => drag(event, "burst")}
    ></button>
  {/if}
</div>

<style>
  .gizmo {
    position: absolute;
    z-index: 2;
    width: 0;
    height: 0;
    pointer-events: none;
  }

  .guide {
    position: absolute;
    overflow: visible;
    fill: none;
    stroke: #dfa2ff;
    stroke-dasharray: 5 4;
    stroke-width: 1.25;
    pointer-events: none;
  }

  .guide :global(g > *) {
    vector-effect: non-scaling-stroke;
  }

  .origin {
    position: absolute;
    width: 8px;
    height: 8px;
    border: 1px solid #dfa2ff;
    border-radius: 50%;
    background: #19112bc9;
    transform: translate(-50%, -50%);
  }

  .handle {
    position: absolute;
    width: 12px;
    height: 12px;
    padding: 0;
    border: 1px solid #f0d4ff;
    border-radius: 50%;
    background: #dfa2ff;
    transform: translate(-50%, -50%);
    pointer-events: auto;
    cursor: grab;
    touch-action: none;
  }

  .handle.outer {
    background: #f4e7ff;
  }

  .handle:active {
    cursor: grabbing;
  }
</style>
