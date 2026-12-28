import type { Behavior, EffectConfig } from "pixi-particle-graph";

function namedFrames(config: EffectConfig) {
  const names = new Set<string>();
  const emitters =
    "nodes" in config ? config.nodes.map((node) => node.emitter) : [config.emitter];
  for (const emitter of emitters) {
    for (const behavior of emitter.behaviors as Behavior[]) {
      if (behavior.type === "texture" && typeof behavior.frame === "string" && behavior.frame) {
        names.add(behavior.frame);
      }
      if ("frames" in behavior && Array.isArray(behavior.frames)) {
        for (const frame of behavior.frames) {
          if (typeof frame === "string") names.add(frame);
        }
      }
    }
  }
  return [...names];
}

export function usageSource(config: EffectConfig) {
  const frames = namedFrames(config);
  const frameLines = frames
    .map((name) => `  ${JSON.stringify(name)}: Texture.WHITE,`)
    .join("\n");
  const framesBlock = frames.length
    ? `const frames = {\n${frameLines}\n};\n\n`
    : "";
  const framesOption = frames.length ? "  frames,\n" : "";

  return `import { Application, Texture } from "pixi.js";
import { ParticleEffect, type EffectConfig } from "pixi-particle-graph";

const config: EffectConfig = ${JSON.stringify(config, null, 2)};

const app = new Application();
await app.init({ background: "#0d1118", resizeTo: window });
document.body.appendChild(app.canvas);

${framesBlock}const effect = new ParticleEffect({
  texture: Texture.WHITE,
${framesOption}  config,
  autoUpdate: true,
});

app.stage.addChild(effect.view);
effect.view.position.set(app.screen.width / 2, app.screen.height * 0.7);
`;
}
