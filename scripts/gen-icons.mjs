#!/usr/bin/env node
// Generates src/app/apple-icon.png and src/app/favicon.ico from src/app/icon.svg.
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const svg = readFileSync("src/app/icon.svg");
const apple = await sharp(svg, { density: 600 }).resize(180, 180).png().toBuffer();
writeFileSync("src/app/apple-icon.png", apple);
const sizes = await Promise.all([16, 32, 48].map((s) => sharp(svg, { density: 600 }).resize(s, s).png().toBuffer()));
writeFileSync("src/app/favicon.ico", await pngToIco(sizes));
console.log("icons: wrote src/app/apple-icon.png (180px), src/app/favicon.ico (16, 32, 48)");
