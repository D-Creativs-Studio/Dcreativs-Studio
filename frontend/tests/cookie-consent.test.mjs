import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../public/gtag-init.js", import.meta.url), "utf8");

// Runs the analytics file in a small stand-in browser where every timer fires at once
function visit(saved) {
  const store = saved ? { dc_cookie_choice: saved } : {};
  const scripts = [];
  const window = {
    location: { hostname: "dcreativs.com" },
    localStorage: { getItem: key => store[key] ?? null, setItem: (key, value) => { store[key] = value; } },
    addEventListener() {}, removeEventListener() {}, clearTimeout() {},
    setTimeout: fn => fn(),
  };
  const document = { cookie: "", readyState: "complete", createElement: () => ({}), head: { appendChild: script => scripts.push(script.src) } };
  vm.runInNewContext(source, { window, document });
  return { window, scripts, store };
}

test("analytics stays off until the visitor accepts", () => {
  const { window, scripts, store } = visit();
  assert.deepEqual(scripts, []);
  assert.equal(window.dataLayer.length, 0);
  window.dcCookies.choose(true);
  assert.equal(scripts.length, 1);
  assert.match(scripts[0], /googletagmanager\.com/);
  assert.equal(store.dc_cookie_choice, "accepted");
});

test("the saved choice is respected on the next visit", () => {
  assert.equal(visit("accepted").scripts.length, 1);
  assert.equal(visit("declined").scripts.length, 0);
});

test("declining later switches analytics off", () => {
  const { window, store } = visit("accepted");
  window.dcCookies.choose(false);
  assert.equal(window["ga-disable-G-0ZCYT1P7E6"], true);
  assert.equal(store.dc_cookie_choice, "declined");
});
