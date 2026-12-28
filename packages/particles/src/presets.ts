import { cloneEffect } from "./defaults.js";
import type {
  Behavior,
  EffectConfig,
  EffectLink,
  EffectNode,
  EmitterConfig,
} from "./types.js";

const FIREWORK_LOOP = 2.68;

function numbered(folder: string, count: number) {
  return Array.from({ length: count }, (_, index) => `${folder}/${String(index).padStart(4, "0")}`);
}

function variants(folder: string, count: number) {
  return Array.from(
    { length: count },
    (_, index) => `${folder}/${folder}_${String(index).padStart(2, "0")}`,
  );
}

// Keep directional sprites upright with the current packed atlas.
const FLAME = ["flame/0001", "flame/0004", "flame/0005", "flame/0006", "flame/0007"];
const GOLD_COIN = ["gold_coin/0004", "gold_coin/0005", "gold_coin/0002", "gold_coin/0007"];
const TWINKLE = numbered("twinkle", 4);
const BUBBLE_POP = numbered("bubble_pop", 5);
const COIN_GLINT = ["coin_glint/0001", "coin_glint/0002"];
const FIRE_CORE = variants("fire_core", 2);
const EMBER = variants("ember", 4);
const FIRE_SPARK = ["fire_spark/fire_spark_00", "fire_spark/fire_spark_02"];
const FIRE_WISP = "fire_wisp/fire_wisp_00";
const SOFT_SMOKE = variants("soft_smoke", 4);
const SMOKE_WISP = variants("smoke_wisp", 3);
const CARTOON_SMOKE = variants("cartoon_smoke", 4);
const EXPLOSION_PUFF = variants("explosion_puff", 4);
const SMOKE_BURST = variants("smoke_burst", 3);
const GAS_CLOUD = variants("gas_cloud", 3);
const GLOW = variants("glow", 3);
const SHINE = variants("shine", 3);
const STAR_SPARKLE = variants("star_sparkle", 4);
const LIGHT_STREAK = variants("light_streak", 3);
const DEBRIS = variants("debris", 5);
const IMPACT_FLASH = variants("impact_flash", 3);
const SHOCKWAVE = variants("shockwave", 3);
const ENERGY_ORB = variants("energy_orb", 3);
const WATER_DROP = variants("water_drop", 3);
const WATER_SPLASH = variants("water_splash", 4);
const RIPPLE_RING = variants("ripple_ring", 2);
const SNOWFLAKE = variants("snowflake", 5);
const SOFT_SNOW = variants("soft_snow", 2);
const CARTOON_BUBBLE = variants("cartoon_bubble", 3);
const SOAP_BUBBLE = variants("soap_bubble", 3);
const REWARD_SPARKLE = variants("reward_sparkle", 3);

function emitter(
  seed: number,
  extras: Partial<EmitterConfig> & Pick<EmitterConfig, "lifetime" | "behaviors">,
): EmitterConfig {
  return {
    rate: 0,
    burst: 0,
    maxParticles: 64,
    emitterLifetime: -1,
    seed,
    ...extras,
  };
}

function graph(name: string, nodes: EffectNode[], links?: EffectLink[]): EffectConfig {
  return links?.length ? { version: 1, name, nodes, links } : { version: 1, name, nodes };
}

function tint(start: string, end = start): Behavior {
  return {
    type: "color",
    stops: [
      { time: 0, value: start },
      { time: 1, value: end },
    ],
  };
}

function fade(start: number, end: number): Behavior {
  return {
    type: "alpha",
    stops: [
      { time: 0, value: start },
      { time: 1, value: end },
    ],
  };
}

function size(start: number, end: number, minMultiplier?: number): Behavior {
  return {
    type: "scale",
    stops: [
      { time: 0, value: start },
      { time: 1, value: end },
    ],
    ...(minMultiplier !== undefined ? { minMultiplier } : {}),
  };
}

function shineEmitter(
  seed: number,
  extras: Partial<EmitterConfig> & Pick<EmitterConfig, "lifetime" | "behaviors">,
): EmitterConfig {
  return emitter(seed, extras);
}

function fireworkShow(
  name: string,
  seed: number,
  sourceLife: number,
  petalStart: number,
  petalColor: string,
  heartColor: string,
): EffectConfig {
  const nodes: EffectNode[] = [
    {
      id: "source",
      emitter: shineEmitter(seed, {
        lifetime: { min: sourceLife, max: sourceLife },
        burst: 1,
        rate: 1 / FIREWORK_LOOP,
        maxParticles: 4,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 125, max: 139, angle: -90, spread: 16 },
          { type: "acceleration", x: 0, y: 100 },
          { type: "rotation", startMin: 180, startMax: 180, speedMin: 0, speedMax: 0 },
          { type: "textureRandom", frames: FIRE_SPARK },
          size(25, 14, 0.85),
          tint("#ffe4b9"),
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "trail",
      emitter: shineEmitter(37, {
        lifetime: { min: 0.48, max: 0.48 },
        maxParticles: 240,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 3, max: 12, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 36 },
          { type: "textureRandom", frames: GLOW },
          size(13, 2, 0.65),
          fade(0.78, 0),
          tint("#ffad5f"),
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "petals",
      emitter: shineEmitter(37, {
        lifetime: { min: 1.15, max: 1.6 },
        maxParticles: 80,
        behaviors: [
          { type: "spawnBurst", radius: 3, startAngle: petalStart },
          { type: "speed", min: 52, max: 86, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 63 },
          { type: "textureRandom", frames: SHINE },
          {
            type: "scale",
            stops: [
              { time: 0, value: 18 },
              { time: 0.5, value: 11 },
              { time: 1, value: 2 },
            ],
            minMultiplier: 0.8,
          },
          fade(1, 0.16),
          tint(petalColor),
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "heart",
      emitter: shineEmitter(37, {
        lifetime: { min: 0.62, max: 1.05 },
        maxParticles: 48,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 18, max: 46, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 48 },
          { type: "textureRandom", frames: GLOW },
          size(17, 3, 0.65),
          fade(1, 0),
          tint(heartColor),
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "embers",
      emitter: shineEmitter(37, {
        lifetime: { min: 0.24, max: 0.43 },
        maxParticles: 800,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 2, max: 9, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 50 },
          { type: "textureRandom", frames: SHINE },
          size(8, 1, 0.55),
          fade(0.85, 0),
          tint(petalColor),
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "twinkle",
      emitter: shineEmitter(37, {
        lifetime: { min: 0.38, max: 0.38 },
        maxParticles: 80,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 2, max: 12, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 65 },
          { type: "animatedRandom", frames: TWINKLE, fps: 12, loop: true },
          {
            type: "scale",
            stops: [
              { time: 0, value: 5 },
              { time: 0.5, value: 17 },
              { time: 1, value: 0 },
            ],
            minMultiplier: 0.8,
          },
          tint("#ffffff"),
          { type: "blend", mode: "add" },
        ],
      }),
    },
  ];

  return {
    version: 1,
    name,
    nodes,
    links: [
      { from: "source", to: "trail", event: "interval", interval: 0.03, count: 1 },
      { from: "source", to: "petals", event: "death", count: 60 },
      { from: "source", to: "heart", event: "death", count: 35 },
      {
        from: "petals",
        to: "embers",
        event: "interval",
        interval: 0.044,
        count: 1,
        inherit: { velocity: 0.08 },
      },
      {
        from: "petals",
        to: "twinkle",
        event: "lifetime",
        at: 0.76,
        probability: 0.25,
        count: 1,
      },
    ],
  };
}

function flameEmitter(
  seed: number,
  rate: number,
  extras: Partial<EmitterConfig> = {},
): EmitterConfig {
  return emitter(seed, {
    lifetime: { min: 0.45, max: 0.84 },
    rate,
    maxParticles: 360,
    behaviors: [
      { type: "spawnRect", width: 24, height: 5 },
      { type: "speed", min: 80, max: 134, angle: -90, spread: 19 },
      { type: "acceleration", x: 0, y: -24 },
      { type: "rotation", startMin: -12, startMax: 12, speedMin: -16, speedMax: 16 },
      { type: "animatedRandom", frames: FLAME, fps: 11, loop: true },
      {
        type: "color",
        stops: [
          { time: 0, value: "#ffb233" },
          { time: 0.45, value: "#ff5716" },
          { time: 1, value: "#b31b11" },
        ],
      },
      {
        type: "alpha",
        stops: [
          { time: 0, value: 0.6 },
          { time: 0.36, value: 0.85 },
          { time: 1, value: 0 },
        ],
      },
      {
        type: "scale",
        stops: [
          { time: 0, value: 46 },
          { time: 0.32, value: 66 },
          { time: 1, value: 12 },
        ],
        minMultiplier: 0.64,
      },
      { type: "blend", mode: "normal" },
    ],
    ...extras,
  });
}

function smokeEmitter(
  seed: number,
  rate: number,
  lifeMin: number,
  lifeMax: number,
  frames: string[],
  extras: Partial<EmitterConfig> = {},
): EmitterConfig {
  return emitter(seed, {
    lifetime: { min: lifeMin, max: lifeMax },
    rate,
    maxParticles: 160,
    behaviors: [
      { type: "spawnRect", width: 36, height: 8 },
      { type: "speed", min: 38, max: 62, angle: -90, spread: 24 },
      { type: "acceleration", x: 13, y: -8 },
      { type: "rotation", startMin: 0, startMax: 360, speedMin: -18, speedMax: 18 },
      { type: "textureRandom", frames },
      tint("#d8d8d8", "#7a7a7a"),
      {
        type: "alpha",
        stops: [
          { time: 0, value: 0 },
          { time: 0.32, value: 0.34 },
          { time: 1, value: 0 },
        ],
      },
      size(32, 106, 0.7),
      { type: "blend", mode: "normal" },
    ],
    ...extras,
  });
}

export const presets = {
  trail: {
    version: 1,
    name: "Trail",
    emitter: emitter(11, {
      lifetime: { min: 0.36, max: 0.76 },
      rate: 78,
      maxParticles: 300,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 86, max: 166, angle: 180, spread: 18 },
        { type: "acceleration", x: 0, y: 24 },
        { type: "textureRandom", frames: [...GLOW, ...SHINE, ...STAR_SPARKLE, ...LIGHT_STREAK] },
        tint("#fff3bc", "#ff568a"),
        fade(1, 0),
        size(22, 2, 0.52),
        { type: "blend", mode: "add" },
      ],
    }),
  },
  fountain: graph(
    "Fountain",
    [
      {
        id: "drops",
        emitter: emitter(21, {
          lifetime: { min: 1.23, max: 1.25 },
          rate: 88,
          maxParticles: 500,
          behaviors: [
            { type: "spawnRect", width: 7, height: 2 },
            { type: "speed", min: 293, max: 297, angle: -90, spread: 30 },
            { type: "acceleration", x: 0, y: 477 },
            { type: "rotation", startMin: -10, startMax: 10, speedMin: -16, speedMax: 16 },
            { type: "textureRandom", frames: WATER_DROP },
            tint("#abf8ff", "#498aff"),
            fade(1, 0.64),
            size(13, 8, 0.48),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "splash",
        emitter: emitter(22, {
          lifetime: { min: 0.22, max: 0.36 },
          maxParticles: 180,
          behaviors: [
            { type: "spawnPoint" },
            { type: "textureRandom", frames: WATER_SPLASH },
            tint("#d7f6ff", "#7eb6ff"),
            fade(0.9, 0),
            size(18, 34, 0.7),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "ripple",
        emitter: emitter(23, {
          lifetime: { min: 0.28, max: 0.42 },
          maxParticles: 120,
          behaviors: [
            { type: "spawnPoint" },
            { type: "rotation", startMin: 90, startMax: 90, speedMin: 0, speedMax: 0 },
            { type: "texture", frame: RIPPLE_RING[1] },
            tint("#c8ecff"),
            fade(0.52, 0),
            size(10, 55, 0.8),
            { type: "blend", mode: "add" },
          ],
        }),
      },
    ],
    [
      { from: "drops", to: "splash", event: "death", count: 1, probability: 0.27 },
      { from: "drops", to: "ripple", event: "death", count: 1, probability: 0.25 },
    ],
  ),
  explosion: graph(
    "Explosion",
    [
      {
        id: "flash",
        emitter: emitter(33, {
          lifetime: { min: 0.16, max: 0.24 },
          burst: 1,
          maxParticles: 4,
          emitterLifetime: 0.05,
          behaviors: [
            { type: "spawnPoint" },
            { type: "textureRandom", frames: IMPACT_FLASH },
            tint("#fff1b0", "#ff8a3d"),
            fade(1, 0),
            size(125, 35),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "debris",
        emitter: emitter(34, {
          lifetime: { min: 0.45, max: 0.9 },
          maxParticles: 80,
          behaviors: [
            { type: "spawnBurst", radius: 4 },
            { type: "speed", min: 95, max: 202, angle: 0, spread: 360 },
            { type: "acceleration", x: 0, y: 230 },
            { type: "rotation", startMin: 0, startMax: 360, speedMin: -180, speedMax: 180 },
            { type: "textureRandom", frames: DEBRIS },
            tint("#d8c4a8", "#6a5340"),
            fade(1, 0),
            size(14, 4, 0.5),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "sparks",
        emitter: emitter(35, {
          lifetime: { min: 0.28, max: 0.55 },
          maxParticles: 120,
          behaviors: [
            { type: "spawnBurst", radius: 2 },
            { type: "speed", min: 180, max: 340, angle: 0, spread: 360 },
            { type: "acceleration", x: 0, y: 60 },
            { type: "textureRandom", frames: SHINE },
            tint("#fff1b0", "#ff5a1f"),
            fade(1, 0),
            size(23, 2, 0.52),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "smoke",
        emitter: emitter(36, {
          lifetime: { min: 0.5, max: 0.9 },
          maxParticles: 48,
          behaviors: [
            { type: "spawnBurst", radius: 6 },
            { type: "speed", min: 20, max: 70, angle: 0, spread: 360 },
            { type: "rotation", startMin: 0, startMax: 360, speedMin: -30, speedMax: 30 },
            { type: "textureRandom", frames: SMOKE_BURST },
            tint("#cfcfcf", "#6a6a6a"),
            {
              type: "alpha",
              stops: [
                { time: 0, value: 0 },
                { time: 0.22, value: 0.44 },
                { time: 1, value: 0 },
              ],
            },
            size(28, 78, 0.7),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
    ],
    [
      { from: "flash", to: "debris", event: "birth", count: 15 },
      { from: "flash", to: "sparks", event: "birth", count: 42 },
      { from: "flash", to: "smoke", event: "birth", count: 7 },
    ],
  ),
  snow: {
    version: 1,
    name: "Snow",
    emitter: emitter(44, {
      lifetime: { min: 5, max: 7 },
      rate: 39,
      maxParticles: 350,
      behaviors: [
        { type: "spawnRect", width: 760, height: 62 },
        { type: "speed", min: 36, max: 77, angle: 83, spread: 32 },
        { type: "acceleration", x: 2, y: 7 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -40, speedMax: 40 },
        { type: "textureRandom", frames: [...SNOWFLAKE, ...SOFT_SNOW] },
        tint("#ffffff", "#d7ecff"),
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.15 },
            { time: 0.08, value: 0.86 },
            { time: 0.8, value: 0.74 },
            { time: 1, value: 0 },
          ],
        },
        size(9, 18, 0.42),
        { type: "blend", mode: "normal" },
      ],
    }),
  },
  sparks: {
    version: 1,
    name: "Sparks",
    emitter: emitter(55, {
      lifetime: { min: 0.5, max: 0.9 },
      rate: 58,
      maxParticles: 280,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 110, max: 225, angle: -79, spread: 59 },
        { type: "acceleration", x: 24, y: 272 },
        { type: "rotation", startMin: -27, startMax: 27, speedMin: -50, speedMax: 50 },
        { type: "textureRandom", frames: [...FIRE_SPARK, ...EMBER, ...SHINE] },
        tint("#fff4c2", "#ff5a3d"),
        fade(1, 0),
        size(16, 2, 0.58),
        { type: "blend", mode: "add" },
      ],
    }),
  },
  coins: graph(
    "Coins",
    [
      {
        id: "coins",
        emitter: emitter(66, {
          lifetime: { min: 1.12, max: 1.36 },
          rate: 9,
          maxParticles: 120,
          behaviors: [
            { type: "spawnRect", width: 16, height: 4 },
            { type: "speed", min: 211, max: 269, angle: -90, spread: 74 },
            { type: "acceleration", x: 0, y: 387 },
            { type: "animatedRandom", frames: GOLD_COIN, fps: 9, loop: true },
            {
              type: "alpha",
              stops: [
                { time: 0, value: 0.7 },
                { time: 0.08, value: 1 },
                { time: 0.74, value: 1 },
                { time: 1, value: 0 },
              ],
            },
            size(32, 25, 0.83),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "glint",
        emitter: emitter(67, {
          lifetime: { min: 0.14, max: 0.16 },
          maxParticles: 80,
          behaviors: [
            { type: "spawnPoint" },
            { type: "acceleration", x: 0, y: 387 },
            { type: "animatedSingle", frames: COIN_GLINT, fps: 14, loop: false },
            tint("#fff4c2"),
            fade(0.76, 0),
            size(26, 22),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "sparkle",
        emitter: emitter(68, {
          lifetime: { min: 0.28, max: 0.42 },
          maxParticles: 120,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 12, max: 36, angle: -90, spread: 360 },
            { type: "textureRandom", frames: REWARD_SPARKLE },
            tint("#ffe7a3"),
            fade(1, 0),
            size(14, 4),
            { type: "blend", mode: "add" },
          ],
        }),
      },
    ],
    [
      {
        from: "coins",
        to: "glint",
        event: "lifetime",
        at: 0.38,
        count: 1,
        probability: 0.68,
        inherit: { velocity: 1 },
      },
      { from: "coins", to: "sparkle", event: "interval", interval: 0.13, count: 1, probability: 0.55 },
    ],
  ),
  firework: graph(
    "Firework",
    [
      {
        id: "rocket",
        emitter: emitter(77, {
          lifetime: { min: 0.7, max: 0.7 },
          burst: 1,
          maxParticles: 4,
          emitterLifetime: 0.05,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 189, max: 200, angle: -90, spread: 8 },
            { type: "acceleration", x: 0, y: 126 },
            { type: "rotation", startMin: 180, startMax: 180, speedMin: 0, speedMax: 0 },
            { type: "textureRandom", frames: FIRE_SPARK },
            tint("#fff4c2", "#ffb347"),
            size(31, 15),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "burst",
        emitter: emitter(78, {
          lifetime: { min: 0.45, max: 0.85 },
          maxParticles: 80,
          behaviors: [
            { type: "spawnBurst", radius: 2 },
            { type: "speed", min: 80, max: 135, angle: 0, spread: 360 },
            { type: "acceleration", x: 0, y: 90 },
            { type: "textureRandom", frames: SHINE },
            {
              type: "color",
              stops: [
                { time: 0, value: "#fff1b0" },
                { time: 0.45, value: "#ff6a3d" },
                { time: 1, value: "#7a2cff" },
              ],
            },
            fade(1, 0),
            size(20, 3, 0.56),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "sparks",
        emitter: emitter(79, {
          lifetime: { min: 0.28, max: 0.5 },
          maxParticles: 64,
          behaviors: [
            { type: "spawnBurst", radius: 2 },
            { type: "speed", min: 52, max: 108, angle: 0, spread: 360 },
            { type: "acceleration", x: 0, y: 110 },
            { type: "textureRandom", frames: [...EMBER, ...STAR_SPARKLE] },
            tint("#fff4c2", "#ff6a3d"),
            fade(1, 0),
            size(14, 2, 0.6),
            { type: "blend", mode: "add" },
          ],
        }),
      },
    ],
    [
      { from: "rocket", to: "burst", event: "death", count: 48, inherit: { velocity: 0.06 } },
      { from: "rocket", to: "sparks", event: "death", count: 24, inherit: { velocity: 0.04 } },
    ],
  ),
  lagoon: fireworkShow("Lagoon", 529, 1.39, 0, "#64eeff", "#618bff"),
  rose: fireworkShow("Rose", 784, 1.57, 6, "#ff558d", "#ffac89"),
  aurora: fireworkShow("Aurora", 1039, 1.32, 12, "#c585ff", "#78fff1"),
  bubble: graph(
    "Bubble",
    [
      {
        id: "bubble",
        emitter: emitter(88, {
          lifetime: { min: 1.45, max: 2.25 },
          rate: 8,
          maxParticles: 80,
          behaviors: [
            { type: "spawnRect", width: 342, height: 14 },
            { type: "speed", min: 34, max: 54, angle: -90, spread: 30 },
            { type: "acceleration", x: 5, y: -6 },
            { type: "rotation", startMin: -12, startMax: 12, speedMin: -18, speedMax: 18 },
            { type: "textureRandom", frames: CARTOON_BUBBLE },
            size(26, 48, 0.58),
            {
              type: "alpha",
              stops: [
                { time: 0, value: 0.2 },
                { time: 0.15, value: 0.9 },
                { time: 1, value: 0.75 },
              ],
            },
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "pop",
        emitter: emitter(89, {
          lifetime: { min: 0.25, max: 0.28 },
          maxParticles: 80,
          behaviors: [
            { type: "spawnPoint" },
            { type: "animatedSingle", frames: BUBBLE_POP, fps: 20, loop: false },
            size(52, 65, 0.85),
            fade(1, 0.15),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "droplets",
        emitter: emitter(90, {
          lifetime: { min: 0.24, max: 0.47 },
          maxParticles: 240,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 40, max: 112, angle: -90, spread: 300 },
            { type: "acceleration", x: 0, y: 186 },
            { type: "textureRandom", frames: CARTOON_BUBBLE },
            {
              type: "scale",
              stops: [
                { time: 0, value: 9 },
                { time: 0.5, value: 7 },
                { time: 1, value: 3 },
              ],
              minMultiplier: 0.8,
            },
            {
              type: "alpha",
              stops: [
                { time: 0, value: 1 },
                { time: 0.5, value: 1 },
                { time: 1, value: 0 },
              ],
            },
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "ripple",
        emitter: emitter(91, {
          lifetime: { min: 0.28, max: 0.36 },
          maxParticles: 80,
          behaviors: [
            { type: "spawnPoint" },
            { type: "texture", frame: RIPPLE_RING[0] },
            tint("#d7f6ff"),
            fade(0.42, 0),
            size(26, 64, 0.8),
            { type: "blend", mode: "add" },
          ],
        }),
      },
    ],
    [
      { from: "bubble", to: "pop", event: "death", count: 1 },
      { from: "bubble", to: "droplets", event: "death", count: 4 },
      { from: "bubble", to: "ripple", event: "death", count: 1 },
    ],
  ),
  rain: graph(
    "Rain",
    [
      {
        id: "rain",
        emitter: emitter(91, {
          lifetime: { min: 0.66, max: 0.69 },
          rate: 246,
          maxParticles: 900,
          behaviors: [
            { type: "spawnRect", width: 980, height: 16 },
            { type: "speed", min: 795, max: 824, angle: 78, spread: 2 },
            { type: "acceleration", x: 20, y: 30 },
            { type: "rotation", startMin: -13, startMax: -11, speedMin: 0, speedMax: 0 },
            { type: "texture", frame: "rain/rain_01" },
            tint("#a9ddff", "#69a5df"),
            fade(0.68, 0.32),
            size(34, 49, 0.5),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "splash",
        emitter: emitter(92, {
          lifetime: { min: 0.16, max: 0.26 },
          maxParticles: 240,
          behaviors: [
            { type: "spawnPoint" },
            { type: "textureRandom", frames: WATER_SPLASH },
            tint("#e8f6ff"),
            fade(0.7, 0),
            size(10, 22, 0.7),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "ripple",
        emitter: emitter(93, {
          lifetime: { min: 0.2, max: 0.32 },
          maxParticles: 180,
          behaviors: [
            { type: "spawnPoint" },
            { type: "rotation", startMin: 90, startMax: 90, speedMin: 0, speedMax: 0 },
            { type: "texture", frame: RIPPLE_RING[1] },
            tint("#d7ecff"),
            fade(0.55, 0),
            size(8, 38, 0.8),
            { type: "blend", mode: "add" },
          ],
        }),
      },
    ],
    [
      { from: "rain", to: "splash", event: "death", count: 1, probability: 0.28 },
      { from: "rain", to: "ripple", event: "death", count: 1, probability: 0.18 },
    ],
  ),
  campfire: graph("Campfire", [
    { id: "smoke", emitter: smokeEmitter(96, 6, 1.65, 2.45, SOFT_SMOKE) },
    { id: "fire", emitter: flameEmitter(94, 34) },
    {
      id: "core",
      emitter: emitter(97, {
        lifetime: { min: 0.22, max: 0.4 },
        rate: 16,
        maxParticles: 80,
        behaviors: [
          { type: "spawnRect", width: 16, height: 6 },
          { type: "speed", min: 24, max: 60, angle: -90, spread: 16 },
          { type: "textureRandom", frames: FIRE_CORE },
          tint("#fff6c8", "#ff9a3a"),
          fade(0.61, 0),
          size(39, 22, 0.64),
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "embers",
      emitter: emitter(95, {
        lifetime: { min: 0.7, max: 1.3 },
        rate: 9,
        maxParticles: 80,
        behaviors: [
          { type: "spawnRect", width: 26, height: 6 },
          { type: "speed", min: 65, max: 132, angle: -86, spread: 48 },
          { type: "acceleration", x: 12, y: -12 },
          { type: "textureRandom", frames: EMBER },
          tint("#fff1b0", "#ff5a1f"),
          fade(1, 0),
          size(9, 2),
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "sparks",
      emitter: emitter(98, {
        lifetime: { min: 0.35, max: 0.7 },
        rate: 10,
        maxParticles: 90,
        behaviors: [
          { type: "spawnRect", width: 22, height: 6 },
          { type: "speed", min: 108, max: 175, angle: -84, spread: 35 },
          { type: "acceleration", x: 4, y: 20 },
          { type: "textureRandom", frames: FIRE_SPARK },
          tint("#fff4c2", "#ff6a2a"),
          fade(1, 0),
          size(14, 2),
          { type: "blend", mode: "add" },
        ],
      }),
    },
  ]),
  flame: graph("Flame", [
    { id: "flame", emitter: flameEmitter(101, 26) },
    {
      id: "core",
      emitter: emitter(102, {
        lifetime: { min: 0.2, max: 0.36 },
        rate: 18,
        maxParticles: 90,
        behaviors: [
          { type: "spawnRect", width: 14, height: 6 },
          { type: "speed", min: 30, max: 70, angle: -90, spread: 14 },
          { type: "textureRandom", frames: FIRE_CORE },
          tint("#fff8d0", "#ffb347"),
          fade(0.74, 0),
          size(34, 28, 0.65),
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "wisp",
      emitter: emitter(103, {
        lifetime: { min: 0.28, max: 0.5 },
        rate: 10,
        maxParticles: 70,
        behaviors: [
          { type: "spawnRect", width: 18, height: 6 },
          { type: "speed", min: 78, max: 145, angle: -90, spread: 26 },
          { type: "rotation", startMin: -10, startMax: 10, speedMin: -12, speedMax: 12 },
          { type: "texture", frame: FIRE_WISP },
          tint("#ffd27a", "#ff5a1f"),
          fade(0.52, 0),
          size(34, 14, 0.6),
          { type: "blend", mode: "add" },
        ],
      }),
    },
  ]),
  smoke: graph("Smoke", [
    { id: "smoke", emitter: smokeEmitter(102, 13, 1.8, 2.8, SOFT_SMOKE) },
    {
      id: "wisp",
      emitter: smokeEmitter(104, 6, 1.4, 2.2, SMOKE_WISP, {
        behaviors: [
          { type: "spawnRect", width: 28, height: 8 },
          { type: "speed", min: 42, max: 68, angle: -89, spread: 23 },
          { type: "acceleration", x: 12, y: -4 },
          { type: "rotation", startMin: -20, startMax: 20, speedMin: -14, speedMax: 14 },
          { type: "textureRandom", frames: SMOKE_WISP },
          tint("#ececec", "#8a8a8a"),
          {
            type: "alpha",
            stops: [
              { time: 0, value: 0 },
              { time: 0.35, value: 0.38 },
              { time: 1, value: 0 },
            ],
          },
          size(36, 96, 0.7),
          { type: "blend", mode: "normal" },
        ],
      }),
    },
  ]),
  cartoonSmoke: {
    version: 1,
    name: "Cartoon Smoke",
    emitter: emitter(103, {
      lifetime: { min: 0.45, max: 0.75 },
      rate: 94,
      maxParticles: 120,
      emitterLifetime: 0.2,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 56, max: 169, angle: -85, spread: 54 },
        { type: "acceleration", x: 0, y: 40 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -40, speedMax: 80 },
        { type: "textureRandom", frames: CARTOON_SMOKE },
        tint("#ffc990", "#776a8c"),
        fade(0.78, 0),
        size(18, 69, 0.62),
        { type: "blend", mode: "normal" },
      ],
    }),
  },
  cartoonSmokeBlast: graph(
    "Cartoon Smoke Blast",
    [
      {
        id: "smoke",
        emitter: emitter(104, {
          lifetime: { min: 0.5, max: 0.7 },
          burst: 12,
          maxParticles: 80,
          emitterLifetime: 0.15,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 116, max: 270, angle: -90, spread: 46 },
            { type: "acceleration", x: 0, y: 60 },
            { type: "rotation", startMin: -20, startMax: 20, speedMin: -20, speedMax: 20 },
            { type: "textureRandom", frames: CARTOON_SMOKE },
            tint("#f2f2f2", "#8a8a8a"),
            fade(1, 0),
            size(24, 82, 0.6),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "puff",
        emitter: emitter(114, {
          lifetime: { min: 0.4, max: 0.62 },
          maxParticles: 48,
          behaviors: [
            { type: "spawnBurst", radius: 4 },
            { type: "speed", min: 80, max: 220, angle: -90, spread: 50 },
            { type: "rotation", startMin: 0, startMax: 360, speedMin: -30, speedMax: 30 },
            { type: "textureRandom", frames: EXPLOSION_PUFF },
            tint("#ffffff", "#9a9a9a"),
            fade(0.72, 0),
            size(18, 62),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "burst",
        emitter: emitter(115, {
          lifetime: { min: 0.32, max: 0.5 },
          maxParticles: 36,
          behaviors: [
            { type: "spawnBurst", radius: 2 },
            { type: "speed", min: 40, max: 140, angle: 0, spread: 360 },
            { type: "textureRandom", frames: SMOKE_BURST },
            tint("#ececec", "#6e6e6e"),
            fade(0.42, 0),
            size(28, 92),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
    ],
    [
      { from: "smoke", to: "puff", event: "birth", count: 2 },
      { from: "smoke", to: "burst", event: "birth", count: 1 },
    ],
  ),
  gas: graph("Gas", [
    {
      id: "cloud",
      emitter: emitter(105, {
        lifetime: { min: 1.8, max: 2.4 },
        rate: 18,
        maxParticles: 240,
        behaviors: [
          { type: "spawnCircle", radius: 76 },
          { type: "speed", min: 14, max: 38, angle: -83, spread: 110 },
          { type: "rotation", startMin: 0, startMax: 360, speedMin: -12, speedMax: 12 },
          { type: "textureRandom", frames: GAS_CLOUD },
          tint("#51efd0", "#c6ff62"),
          {
            type: "alpha",
            stops: [
              { time: 0, value: 0 },
              { time: 0.35, value: 0.62 },
              { time: 1, value: 0 },
            ],
          },
          size(65, 136, 0.66),
          { type: "blend", mode: "normal" },
        ],
      }),
    },
    {
      id: "wisp",
      emitter: emitter(116, {
        lifetime: { min: 1.4, max: 2.1 },
        rate: 9,
        maxParticles: 80,
        behaviors: [
          { type: "spawnCircle", radius: 68 },
          { type: "speed", min: 19, max: 54, angle: -85, spread: 85 },
          { type: "rotation", startMin: 0, startMax: 360, speedMin: -10, speedMax: 10 },
          { type: "textureRandom", frames: SMOKE_WISP },
          tint("#b6ff7a", "#e8ff8a"),
          {
            type: "alpha",
            stops: [
              { time: 0, value: 0 },
              { time: 0.35, value: 0.47 },
              { time: 1, value: 0 },
            ],
          },
          size(32, 91, 0.68),
          { type: "blend", mode: "normal" },
        ],
      }),
    },
  ]),
  bubbleSpray: graph(
    "Bubble Spray",
    [
      {
        id: "spray",
        emitter: emitter(106, {
          lifetime: { min: 0.54, max: 0.93 },
          rate: 90,
          maxParticles: 180,
          emitterLifetime: 0.18,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 136, max: 218, angle: -90, spread: 66 },
            { type: "acceleration", x: 0, y: 128 },
            { type: "rotation", startMin: -12, startMax: 12, speedMin: -10, speedMax: 10 },
            { type: "textureRandom", frames: SOAP_BUBBLE },
            fade(1, 0.67),
            size(18, 40, 0.53),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "pop",
        emitter: emitter(117, {
          lifetime: { min: 0.24, max: 0.28 },
          maxParticles: 80,
          behaviors: [
            { type: "spawnPoint" },
            { type: "animatedSingle", frames: BUBBLE_POP, fps: 20, loop: false },
            size(31, 46, 0.75),
            fade(1, 0),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
    ],
    [{ from: "spray", to: "pop", event: "death", count: 1, probability: 0.7 }],
  ),
  bubbleStream: graph(
    "Bubble Stream",
    [
      {
        id: "stream",
        emitter: emitter(107, {
          lifetime: { min: 1.45, max: 2.24 },
          rate: 10,
          maxParticles: 80,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 51, max: 79, angle: -93, spread: 27 },
            { type: "acceleration", x: 12, y: -5 },
            { type: "rotation", startMin: -8, startMax: 8, speedMin: -16, speedMax: 16 },
            { type: "textureRandom", frames: SOAP_BUBBLE },
            fade(0.98, 0.62),
            size(19, 43, 0.58),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "ripple",
        emitter: emitter(118, {
          lifetime: { min: 0.28, max: 0.4 },
          maxParticles: 48,
          behaviors: [
            { type: "spawnPoint" },
            { type: "texture", frame: RIPPLE_RING[0] },
            tint("#d7f6ff"),
            fade(0.42, 0),
            size(21, 51, 0.75),
            { type: "blend", mode: "add" },
          ],
        }),
      },
    ],
    [{ from: "stream", to: "ripple", event: "death", count: 1 }],
  ),
  explosion2: graph(
    "Explosion 2",
    [
      {
        id: "flash",
        emitter: emitter(108, {
          lifetime: { min: 0.18, max: 0.28 },
          burst: 1,
          maxParticles: 4,
          emitterLifetime: 0.05,
          behaviors: [
            { type: "spawnPoint" },
            { type: "textureRandom", frames: IMPACT_FLASH },
            tint("#fffbd3", "#ff375c"),
            fade(1, 0),
            size(132, 30),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "shockwave",
        emitter: emitter(119, {
          lifetime: { min: 0.32, max: 0.46 },
          maxParticles: 8,
          behaviors: [
            { type: "spawnPoint" },
            { type: "textureRandom", frames: SHOCKWAVE },
            tint("#ffdf86", "#ff2361"),
            fade(0.9, 0),
            size(20, 218),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "glow",
        emitter: emitter(120, {
          lifetime: { min: 0.45, max: 0.55 },
          rate: 0,
          burst: 0,
          maxParticles: 80,
          emitterLifetime: 0.31,
          behaviors: [
            { type: "spawnBurst", radius: 4 },
            { type: "speed", min: 119, max: 220, angle: 0, spread: 360 },
            { type: "textureRandom", frames: GLOW },
            tint("#ffe590", "#ff2452"),
            fade(1, 0),
            size(42, 6, 0.58),
            { type: "blend", mode: "add" },
          ],
        }),
      },
    ],
    [
      { from: "flash", to: "shockwave", event: "birth", count: 1 },
      { from: "flash", to: "glow", event: "birth", count: 26 },
    ],
  ),
  explosion3: graph(
    "Explosion 3",
    [
      {
        id: "puff",
        emitter: emitter(109, {
          lifetime: { min: 0.5, max: 0.9 },
          burst: 16,
          maxParticles: 80,
          emitterLifetime: 0.12,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 56, max: 157, angle: 0, spread: 360 },
            { type: "acceleration", x: 0, y: 20 },
            { type: "rotation", startMin: 0, startMax: 360, speedMin: -40, speedMax: 40 },
            { type: "textureRandom", frames: EXPLOSION_PUFF },
            {
              type: "color",
              stops: [
                { time: 0, value: "#fff2af" },
                { time: 0.32, value: "#ff8136" },
                { time: 1, value: "#661d39" },
              ],
            },
            fade(0.85, 0),
            size(30, 67, 0.62),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "smoke",
        emitter: emitter(121, {
          lifetime: { min: 0.7, max: 1.1 },
          maxParticles: 48,
          behaviors: [
            { type: "spawnBurst", radius: 6 },
            { type: "speed", min: 20, max: 80, angle: -90, spread: 360 },
            { type: "rotation", startMin: 0, startMax: 360, speedMin: -20, speedMax: 20 },
            { type: "textureRandom", frames: SOFT_SMOKE },
            tint("#c8b8a0", "#3a2414"),
            {
              type: "alpha",
              stops: [
                { time: 0, value: 0 },
                { time: 0.23, value: 0.56 },
                { time: 1, value: 0 },
              ],
            },
            size(32, 96, 0.7),
            { type: "blend", mode: "normal" },
          ],
        }),
      },
      {
        id: "embers",
        emitter: emitter(122, {
          lifetime: { min: 0.35, max: 0.7 },
          maxParticles: 64,
          behaviors: [
            { type: "spawnBurst", radius: 3 },
            { type: "speed", min: 120, max: 280, angle: 0, spread: 360 },
            { type: "acceleration", x: 0, y: 165 },
            { type: "textureRandom", frames: EMBER },
            tint("#fff1b0", "#ff6a2a"),
            fade(1, 0),
            size(17, 2),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "shockwave",
        emitter: emitter(123, {
          lifetime: { min: 0.28, max: 0.4 },
          burst: 1,
          emitterLifetime: 0.1,
          maxParticles: 1,
          behaviors: [
            { type: "spawnPoint" },
            { type: "textureRandom", frames: SHOCKWAVE },
            tint("#ffdfa0"),
            fade(0.72, 0),
            size(44, 235),
            { type: "blend", mode: "add" },
          ],
        }),
      },
    ],
    [
      { from: "puff", to: "smoke", event: "birth", count: 1 },
      { from: "puff", to: "embers", event: "birth", count: 3 },
    ],
  ),
  megamanDeath: graph(
    "Megaman Death",
    [
      {
        id: "orbs",
        emitter: emitter(110, {
          lifetime: { min: 0.7, max: 0.9 },
          rate: 0,
          burst: 12,
          maxParticles: 64,
          emitterLifetime: 0.45,
          behaviors: [
            { type: "spawnBurst", radius: 6 },
            { type: "speed", min: 152, max: 167, angle: 0, spread: 360 },
            { type: "textureRandom", frames: ENERGY_ORB },
            tint("#e3f9ff", "#0ec8f8"),
            fade(1, 0),
            size(35, 14),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "glow",
        emitter: emitter(124, {
          lifetime: { min: 0.4, max: 0.6 },
          maxParticles: 144,
          behaviors: [
            { type: "spawnBurst", radius: 4 },
            { type: "speed", min: 3, max: 12, angle: 0, spread: 360 },
            { type: "textureRandom", frames: GLOW },
            tint("#e3f9ff", "#0ec8f8"),
            fade(0.8, 0),
            size(20, 3),
            { type: "blend", mode: "add" },
          ],
        }),
      },
      {
        id: "sparkle",
        emitter: emitter(125, {
          lifetime: { min: 0.28, max: 0.46 },
          maxParticles: 64,
          behaviors: [
            { type: "spawnBurst", radius: 8 },
            { type: "speed", min: 60, max: 160, angle: 0, spread: 360 },
            { type: "textureRandom", frames: STAR_SPARKLE },
            tint("#ffffff", "#7ae7ff"),
            fade(1, 0),
            size(14, 2),
            { type: "blend", mode: "add" },
          ],
        }),
      },
    ],
    [
      { from: "orbs", to: "glow", event: "interval", interval: 0.055, count: 1 },
      { from: "orbs", to: "sparkle", event: "birth", count: 2 },
    ],
  ),
  flameUneven: graph("Flame Uneven", [
    {
      id: "flame",
      emitter: flameEmitter(111, 22, {
        lifetime: { min: 0.28, max: 0.78 },
        behaviors: [
          { type: "spawnRect", width: 46, height: 10 },
          { type: "speed", min: 54, max: 154, angle: -77, spread: 43 },
          { type: "acceleration", x: 29, y: -26 },
          { type: "rotation", startMin: -18, startMax: 18, speedMin: -20, speedMax: 20 },
          { type: "animatedRandom", frames: FLAME, fps: 12, loop: true },
          {
            type: "color",
            stops: [
              { time: 0, value: "#ffad32" },
              { time: 0.45, value: "#ff4818" },
              { time: 1, value: "#5a1608" },
            ],
          },
          fade(0.84, 0),
          {
            type: "scale",
            stops: [
              { time: 0, value: 42 },
              { time: 0.3, value: 61 },
              { time: 1, value: 9 },
            ],
            minMultiplier: 0.48,
          },
          { type: "blend", mode: "normal" },
        ],
      }),
    },
    {
      id: "wisp",
      emitter: emitter(126, {
        lifetime: { min: 0.3, max: 0.58 },
        rate: 12,
        maxParticles: 60,
        behaviors: [
          { type: "spawnRect", width: 40, height: 8 },
          { type: "speed", min: 28, max: 80, angle: -90, spread: 42 },
          { type: "texture", frame: FIRE_WISP },
          tint("#ffd27a", "#ff5a1f"),
          fade(0.55, 0),
          size(36, 12, 0.55),
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "embers",
      emitter: emitter(127, {
        lifetime: { min: 0.55, max: 1.1 },
        rate: 10,
        maxParticles: 50,
        behaviors: [
          { type: "spawnRect", width: 36, height: 6 },
          { type: "speed", min: 65, max: 136, angle: -70, spread: 47 },
          { type: "acceleration", x: 22, y: -12 },
          { type: "textureRandom", frames: EMBER },
          tint("#fff1b0", "#ff5a1f"),
          fade(1, 0),
          size(10, 3),
          { type: "blend", mode: "add" },
        ],
      }),
    },
  ]),
} as const satisfies Record<string, EffectConfig>;

export type PresetName = keyof typeof presets;

export function getPreset(name: PresetName) {
  return cloneEffect(presets[name]);
}
