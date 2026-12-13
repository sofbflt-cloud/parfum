import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("assets", { recursive: true });

await sharp("assets/icon.svg")
  .resize(1024, 1024, { fit: "contain" })
  .png()
  .toFile("assets/icon.png");

await sharp("assets/adaptive-foreground.svg")
  .resize(1024, 1024, { fit: "contain" })
  .png()
  .toFile("assets/adaptive-foreground.png");

await sharp("assets/splash.svg")
  .resize(1024, 1024, { fit: "contain" })
  .png()
  .toFile("assets/splash.png");

console.log("SCENT LAB icon and splash assets generated.");
