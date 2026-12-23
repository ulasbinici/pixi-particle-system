import { cloneEffect } from "./defaults";
import type { EffectConfig } from "./types";

export const presets = {
  trail: {
    version: 1,
    name: "Trail",
    emitter: {
      lifetime: { min: 0.35, max: 0.7 },
      rate: 48,
      burst: 0,
      maxParticles: 300,
      emitterLifetime: -1,
      seed: 11,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 20, max: 50, angle: 180, spread: 24 },
        { type: "acceleration", x: 0, y: 10 },
        {
          type: "color",
          stops: [
            { time: 0, value: "#fff7d1" },
            { time: 1, value: "#ff7a45" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 14 },
            { time: 1, value: 2 },
          ],
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  fountain: {
    version: 1,
    name: "Fountain",
    emitter: {
      lifetime: { min: 0.9, max: 1.4 },
      rate: 70,
      burst: 0,
      maxParticles: 500,
      emitterLifetime: -1,
      seed: 21,
      behaviors: [
        { type: "spawnRect", width: 12, height: 4 },
        { type: "speed", min: 220, max: 320, angle: -90, spread: 28 },
        { type: "acceleration", x: 0, y: 420 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -120, speedMax: 120 },
        {
          type: "color",
          stops: [
            { time: 0, value: "#d7f6ff" },
            { time: 1, value: "#4d7cff" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 12 },
            { time: 1, value: 3 },
          ],
          minMultiplier: 0.6,
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  explosion: {
    version: 1,
    name: "Explosion",
    emitter: {
      lifetime: { min: 0.45, max: 0.9 },
      rate: 0,
      burst: 72,
      maxParticles: 200,
      emitterLifetime: 0.05,
      seed: 33,
      behaviors: [
        { type: "spawnBurst", radius: 4 },
        { type: "speed", min: 140, max: 280, angle: 0, spread: 360 },
        { type: "acceleration", x: 0, y: 80 },
        {
          type: "color",
          stops: [
            { time: 0, value: "#fff1b0" },
            { time: 0.4, value: "#ff8a3d" },
            { time: 1, value: "#7a2cff" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 16 },
            { time: 1, value: 0 },
          ],
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  snow: {
    version: 1,
    name: "Snow",
    emitter: {
      lifetime: { min: 3.5, max: 5.5 },
      rate: 28,
      burst: 0,
      maxParticles: 350,
      emitterLifetime: -1,
      seed: 44,
      behaviors: [
        { type: "spawnRect", width: 720, height: 8 },
        { type: "speed", min: 30, max: 70, angle: 90, spread: 18 },
        { type: "acceleration", x: 8, y: 12 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -40, speedMax: 40 },
        {
          type: "color",
          stops: [
            { time: 0, value: "#ffffff" },
            { time: 1, value: "#d7ecff" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.9 },
            { time: 1, value: 0.15 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 6 },
            { time: 1, value: 10 },
          ],
          minMultiplier: 0.5,
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  sparks: {
    version: 1,
    name: "Sparks",
    emitter: {
      lifetime: { min: 0.5, max: 0.9 },
      rate: 40,
      burst: 0,
      maxParticles: 280,
      emitterLifetime: -1,
      seed: 55,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 90, max: 180, angle: -90, spread: 50 },
        { type: "acceleration", x: 0, y: 160 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -180, speedMax: 180 },
        { type: "textureRandom", frames: ["circle", "square", "diamond", "star"] },
        {
          type: "color",
          stops: [
            { time: 0, value: "#fff4c2" },
            { time: 1, value: "#ff5a3d" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 16 },
            { time: 1, value: 4 },
          ],
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  coins: {
    version: 1,
    name: "Coins",
    emitter: {
      lifetime: { min: 0.8, max: 1.2 },
      rate: 18,
      burst: 0,
      maxParticles: 120,
      emitterLifetime: -1,
      seed: 66,
      behaviors: [
        { type: "spawnRect", width: 40, height: 8 },
        { type: "speed", min: 40, max: 90, angle: -90, spread: 30 },
        { type: "acceleration", x: 0, y: 80 },
        {
          type: "animatedSingle",
          frames: ["coin0", "coin1", "coin2", "coin3"],
          fps: 10,
          loop: true,
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 22 },
            { time: 1, value: 18 },
          ],
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  firework: {
    version: 1,
    name: "Firework",
    nodes: [
      {
        id: "rocket",
        emitter: {
          lifetime: { min: 0.7, max: 0.7 },
          rate: 0,
          burst: 1,
          maxParticles: 4,
          emitterLifetime: 0.05,
          seed: 77,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 260, max: 300, angle: -90, spread: 8 },
            { type: "acceleration", x: 0, y: 40 },
            {
              type: "color",
              stops: [
                { time: 0, value: "#fff4c2" },
                { time: 1, value: "#ffb347" },
              ],
            },
            {
              type: "scale",
              stops: [
                { time: 0, value: 10 },
                { time: 1, value: 6 },
              ],
            },
            { type: "blend", mode: "add" },
          ],
        },
      },
      {
        id: "burst",
        emitter: {
          lifetime: { min: 0.45, max: 0.85 },
          rate: 0,
          burst: 0,
          maxParticles: 80,
          emitterLifetime: -1,
          seed: 78,
          behaviors: [
            { type: "spawnBurst", radius: 2 },
            { type: "speed", min: 80, max: 180, angle: 0, spread: 360 },
            { type: "acceleration", x: 0, y: 90 },
            {
              type: "color",
              stops: [
                { time: 0, value: "#fff1b0" },
                { time: 0.45, value: "#ff6a3d" },
                { time: 1, value: "#7a2cff" },
              ],
            },
            {
              type: "alpha",
              stops: [
                { time: 0, value: 1 },
                { time: 1, value: 0 },
              ],
            },
            {
              type: "scale",
              stops: [
                { time: 0, value: 14 },
                { time: 1, value: 0 },
              ],
            },
            { type: "blend", mode: "add" },
          ],
        },
      },
    ],
    links: [
      {
        from: "rocket",
        to: "burst",
        event: "death",
        count: 48,
        inherit: { velocity: 0.2 },
      },
    ],
  },
} as const satisfies Record<string, EffectConfig>;

export type PresetName = keyof typeof presets;

export function getPreset(name: PresetName) {
  return cloneEffect(presets[name]);
}
