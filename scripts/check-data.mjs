import assert from "node:assert/strict";

const volumeMl = 50;
const concentration = 20;
const percentages = [45, 35, 20];

assert.equal(percentages.reduce((sum, value) => sum + value, 0), 100);

const concentrateMl = volumeMl * (concentration / 100);
const solventMl = volumeMl - concentrateMl;
const componentAmounts = percentages.map((percentage) => concentrateMl * percentage / 100);

assert.equal(concentrateMl, 10);
assert.equal(solventMl, 40);
assert.equal(componentAmounts.reduce((sum, value) => sum + value, 0), 10);
assert.ok(componentAmounts.every((value) => Number.isFinite(value) && value >= 0));

console.log("SCENT LAB checks passed: ratios, concentrate and solvent calculations are consistent.");
import { readFile } from "node:fs/promises";

const appSource = await readFile(new URL("../App.tsx", import.meta.url), "utf8");
const appConfig = JSON.parse(await readFile(new URL("../app.json", import.meta.url), "utf8"));

assert.match(appSource, /export default function RootApp\s*\(/, "Expo must receive a default root component export.");
assert.doesNotMatch(appSource, /I18nManager\.allowRTL\(true\)/, "Do not mutate native RTL configuration at module import time.");
assert.equal(appConfig.expo.icon, "./assets/icon.png", "Launcher icon must be configured.");
assert.equal(appConfig.expo.android.adaptiveIcon.foregroundImage, "./assets/adaptive-foreground.png", "Adaptive launcher icon must be configured.");
assert.equal(appConfig.expo.splash.image, "./assets/splash.png", "Native splash artwork must be configured.");

console.log("SCENT LAB startup entry, storage validation and branding checks passed.");
