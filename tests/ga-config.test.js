import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const script = readFileSync("index.html", "utf8").match(/<script>([\s\S]*?)<\/script>/)[1];

function boot(hostname = "lambertworks.us", { idle = true, readyState = "loading" } = {}) {
  const scripts = [];
  const listeners = new Map();
  const timers = new Map();
  const idleCallbacks = new Map();
  let nextId = 0;
  const listen = (type, callback) => listeners.set(type, callback);
  const unlisten = (type) => listeners.delete(type);
  const window = {
    location: { hostname },
    addEventListener: listen,
    removeEventListener: unlisten,
    setTimeout: (callback, delay) => { const id = ++nextId; timers.set(id, { callback, delay }); return id; },
    clearTimeout: (id) => timers.delete(id),
  };
  if (idle) {
    window.requestIdleCallback = (callback, options) => {
      const id = ++nextId;
      idleCallbacks.set(id, { callback, options });
      return id;
    };
    window.cancelIdleCallback = (id) => idleCallbacks.delete(id);
  }
  const document = {
    readyState,
    visibilityState: "visible",
    addEventListener: listen,
    removeEventListener: unlisten,
    createElement: () => ({}),
    head: { appendChild: (tag) => scripts.push(tag) },
  };
  runInNewContext(script, { window, document });
  return { window, document, scripts, timers, idleCallbacks, emit: (type) => listeners.get(type)?.() };
}

for (const hostname of ["lambertworks.us", "www.lambertworks.us"]) {
  test(`GA4 queues immediately but waits until post-load idle: ${hostname}`, () => {
    const app = boot(hostname);
    assert.equal(app.scripts.length, 0);
    assert.equal(app.window.dataLayer[1][0], "config");
    assert.equal(app.window.dataLayer[1][1], "G-670S7XVRPK");
    app.emit("load");
    assert.equal(app.scripts.length, 0);
    const idle = [...app.idleCallbacks.values()][0];
    assert.equal(idle.options.timeout, 1500);
    idle.callback();
    assert.equal(app.scripts.length, 1);
    assert.equal(app.scripts[0].async, true);
    assert.equal(app.scripts[0].src, "https://www.googletagmanager.com/gtag/js?id=G-670S7XVRPK");
    assert.equal(app.timers.size, 0);
    assert.equal(app.idleCallbacks.size, 0);
  });
}

for (const hostname of ["localhost", "127.0.0.1", "preview.lambertworks.us", "lambertworks.us.example.com"]) {
  test(`GA4 excludes non-production host: ${hostname}`, () => {
    const app = boot(hostname);
    assert.equal(app.scripts.length, 0);
    assert.equal(app.window.gtag, undefined);
    assert.equal(app.timers.size, 0);
  });
}

test("an early lead starts GA4 once and preserves the queued event", () => {
  const app = boot();
  const deadline = [...app.timers.values()][0].callback;
  app.window.gtag("event", "generate_lead", { lead_method: "contact_form" });
  app.window.gtag("event", "contact_click", { contact_method: "email" });
  app.emit("load");
  deadline();
  assert.equal(app.scripts.length, 1);
  assert.equal(app.window.dataLayer[2][1], "generate_lead");
  assert.equal(app.window.dataLayer[3][1], "contact_click");
});

test("hidden visits start GA4 without waiting for load", () => {
  const app = boot();
  app.emit("visibilitychange");
  assert.equal(app.scripts.length, 0);
  app.document.visibilityState = "hidden";
  app.emit("visibilitychange");
  assert.equal(app.scripts.length, 1);
});

test("a slow load has a bounded fallback", () => {
  const app = boot();
  const deadline = [...app.timers.values()][0];
  assert.equal(deadline.delay, 4000);
  deadline.callback();
  assert.equal(app.scripts.length, 1);
});

test("browsers without idle callbacks use a post-load timer", () => {
  const app = boot("lambertworks.us", { idle: false });
  app.emit("load");
  const deferred = [...app.timers.values()].find(({ delay }) => delay === 1500);
  deferred.callback();
  assert.equal(app.scripts.length, 1);
  assert.equal(app.timers.size, 0);
});

test("an already loaded document still schedules analytics", () => {
  const app = boot("lambertworks.us", { readyState: "complete" });
  assert.equal(app.scripts.length, 0);
  [...app.idleCallbacks.values()][0].callback();
  assert.equal(app.scripts.length, 1);
});
