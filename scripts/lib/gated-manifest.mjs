import fs from "node:fs";
import path from "node:path";

/** Write gated JSON plus a TS module the Vercel function can import. */
export function writeGatedManifest({ jsonFile, moduleFile, data, comment }) {
  fs.mkdirSync(path.dirname(jsonFile), { recursive: true });
  fs.writeFileSync(jsonFile, JSON.stringify(data, null, 2));
  const jsonText = JSON.stringify(data);
  fs.writeFileSync(
    moduleFile,
    [
      "/**",
      ` * ${comment}`,
      " * AUTO-GENERATED — do not edit.",
      " */",
      "const RAW = " + JSON.stringify(jsonText) + ";",
      "",
      "export default JSON.parse(RAW);",
      "",
    ].join("\n"),
  );
}

export function removeIfExists(filePath) {
  if (fs.existsSync(filePath)) fs.rmSync(filePath, { recursive: true, force: true });
}
