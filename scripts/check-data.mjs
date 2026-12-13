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