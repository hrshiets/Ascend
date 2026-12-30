import fs from "node:fs";
const file = "dist/sw.js";
fs.writeFileSync(
  file,
  fs
    .readFileSync(file, "utf8")
    .replace("BUILD_VER", String(Date.now()))
    .replace(
      "ASSET_LIST",
      JSON.stringify([
        "./",
        "./index.html",
        "./icon.svg",
        "./manifest.webmanifest",
        ...fs.readdirSync("dist/assets").map((a) => "./assets/" + a),
      ]),
    ),
);
