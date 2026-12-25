import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("opening a project file's address by itself leads to the portfolio", async () => {
  const { redirects } = JSON.parse(await read("vercel.json"));
  const rule = redirects.find(rule => rule.has?.some(item => item.key === "sec-fetch-dest" && item.value === "document"));
  for (const path of ["/projects/motion/awdec-recap.mp4", "/project-media/kwado/cover.webp", "/models/chess.glb"]) {
    assert.match(path, new RegExp(`^${rule.source}$`));
  }
  for (const path of ["/works/ui-ux-design/kwado", "/prototypes/kwado/index.html", "/prototypes/radia/index.html"]) {
    assert.doesNotMatch(path, new RegExp(`^${rule.source}$`));
  }
  assert.equal(rule.destination, "/works");
});

test("project pages never link to a media file and hide the video download button", async () => {
  for (const path of ["src/components/ui/ProjectShowcase.jsx", "src/pages/ProjectDetailPage.jsx"]) {
    const source = await read(path);
    assert.doesNotMatch(source, /href=\{(image|prototype|cut|slide|project\.video|project\.image)/);
    assert.equal((source.match(/<video/g) || []).length, (source.match(/controlsList="nodownload"/g) || []).length);
  }
});
