import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

interface ManifestIcon {
  src: string;
  sizes: string;
  purpose?: string;
}

const manifest = JSON.parse(
  readFileSync(
    new URL("../../public/manifest.webmanifest", import.meta.url),
    "utf8",
  ),
) as {
  id?: string;
  start_url: string;
  scope: string;
  icons: ManifestIcon[];
};

function getIconPurposes(icon: ManifestIcon) {
  return (icon.purpose ?? "any").split(" ");
}

describe("web app manifest", () => {
  it("uses manifest-relative identity, launch and scope URLs", () => {
    expect(manifest.id).toBe("./");
    expect(manifest.start_url).toBe("./");
    expect(manifest.scope).toBe("./");
  });

  it("resolves every icon beside the manifest under any deployment base", () => {
    for (const icon of manifest.icons) {
      expect(icon.src).toMatch(/^\.\/currency-.+\.png$/);
    }
  });

  it("only uses icon purposes that browsers understand", () => {
    for (const icon of manifest.icons) {
      for (const purpose of getIconPurposes(icon)) {
        expect(["any", "maskable", "monochrome"]).toContain(purpose);
      }
    }
  });

  it("provides 192px and 512px icons for both regular and maskable use", () => {
    for (const purpose of ["any", "maskable"]) {
      const sizes = manifest.icons
        .filter((icon) => getIconPurposes(icon).includes(purpose))
        .map((icon) => icon.sizes);

      expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    }
  });
});
