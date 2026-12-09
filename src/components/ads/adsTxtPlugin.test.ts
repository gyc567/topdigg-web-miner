import { describe, it, expect } from "vitest";
import { adsenseAdsTxtPlugin } from "./adsTxtPlugin";

const CLIENT = "ca-pub-1234567890123456";

function run(clientId: string) {
  const plugin = adsenseAdsTxtPlugin(clientId);
  const files: unknown[] = [];
  const hook = plugin.generateBundle;
  if (typeof hook !== "function") throw new Error("generateBundle missing");
  hook.call({ emitFile: (file: unknown) => files.push(file) } as never);
  return files;
}

describe("adsenseAdsTxtPlugin", () => {
  it("emits ads.txt for a valid publisher id", () => {
    expect(run(CLIENT)).toEqual([
      {
        type: "asset",
        fileName: "ads.txt",
        source: "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
      },
    ]);
  });

  it("emits nothing when the publisher id is empty or invalid", () => {
    expect(run("")).toEqual([]);
    expect(run("ca-pub-NOTREAL")).toEqual([]);
  });
});
