import type { EffectConfig } from "@pixi-fx/particles";

export function usageSource(config: EffectConfig) {
  return `import { Application, Texture } from "pixi.js";
import { ParticleEffect, type EffectConfig } from "@pixi-fx/particles";

const config: EffectConfig = ${JSON.stringify(config, null, 2)};

const app = new Application();
await app.init({ background: "#0d1118", resizeTo: window });
document.body.appendChild(app.canvas);

const effect = new ParticleEffect({
  texture: Texture.WHITE,
  config,
  autoUpdate: true,
});

app.stage.addChild(effect.view);
effect.view.position.set(app.screen.width / 2, app.screen.height * 0.7);
`;
}
