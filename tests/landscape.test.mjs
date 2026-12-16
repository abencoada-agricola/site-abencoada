import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = (
  await readFile(new URL("../src/landscape.js", import.meta.url), "utf8")
).replace("export function", "function");

function setup({ reduced = false, ready = true } = {}) {
  const target = () => {
    const listeners = new Map();
    return {
      addEventListener(name, callback) {
        listeners.set(name, callback);
      },
      emit(name) {
        listeners.get(name)?.();
      },
    };
  };
  let top = 0;
  let time = 0;
  let nextFrame;
  let intersect;
  const stage = { offsetHeight: 600 };
  const section = {
    getBoundingClientRect: () => ({ top, height: 1800 }),
    querySelector: () => stage,
  };
  const copy = { style: {} };
  const video = Object.assign(target(), {
    duration: ready ? 8 : NaN,
    readyState: ready ? 4 : 0,
    seeking: false,
    pause() {},
  });
  Object.defineProperty(video, "currentTime", {
    get: () => time,
    set(value) {
      time = value;
      video.seeking = true;
    },
  });
  const button = Object.assign(target(), {
    attrs: {},
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
  });
  const container = { dataset: {}, querySelector: () => video };
  const document = Object.assign(target(), {
    hidden: false,
    querySelector: (selector) => (selector === ".hero-copy" ? copy : section),
  });
  const motion = Object.assign(target(), { matches: reduced });
  const window = target();
  class Observer {
    constructor(callback) {
      intersect = callback;
    }
    observe() {}
  }
  window.IntersectionObserver = Observer;
  const context = vm.createContext({
    document,
    window,
    IntersectionObserver: Observer,
    addEventListener: window.addEventListener,
    requestAnimationFrame(callback) {
      nextFrame = callback;
      return 1;
    },
  });
  vm.runInContext(source, context);
  context.createLandscape(container, button, motion);
  return {
    video,
    button,
    container,
    copy,
    document,
    motion,
    stage,
    scroll(y) {
      top = -y;
      window.emit("scroll");
      nextFrame?.();
      nextFrame = null;
    },
    finishSeek() {
      video.seeking = false;
      video.emit("seeked");
    },
    resize() {
      window.emit("resize");
    },
    visible(value) {
      intersect([{ isIntersecting: value }]);
    },
  };
}

test("scroll selects the same frame in both directions and pause freezes it", () => {
  const scene = setup();
  scene.scroll(600);
  scene.finishSeek();
  const midpoint = (8 - 1 / 24) / 2;
  assert.equal(scene.video.currentTime, midpoint);
  assert.equal(scene.copy.inert, true);
  scene.button.emit("click");
  scene.scroll(1200);
  assert.equal(scene.video.currentTime, midpoint);
  scene.button.emit("click");
  scene.finishSeek();
  assert.equal(scene.video.currentTime, 8 - 1 / 24);
  scene.scroll(0);
  scene.finishSeek();
  assert.equal(scene.video.currentTime, 0);
  assert.equal(scene.copy.inert, false);
});

test("a busy decoder uses the latest destination, including a direction change", () => {
  const scene = setup();
  scene.scroll(300);
  scene.scroll(1200);
  scene.scroll(600);
  scene.finishSeek();
  assert.equal(scene.video.currentTime, (8 - 1 / 24) / 2);
});

test("reduced motion, hidden tab and offscreen video suspend scroll seeking", () => {
  const scene = setup({ reduced: true });
  scene.scroll(600);
  assert.equal(scene.video.currentTime, 0);
  scene.button.emit("click");
  scene.finishSeek();
  const midpoint = scene.video.currentTime;
  scene.document.hidden = true;
  scene.scroll(1200);
  assert.equal(scene.video.currentTime, midpoint);
  scene.document.hidden = false;
  scene.document.emit("visibilitychange");
  scene.finishSeek();
  scene.visible(false);
  scene.scroll(0);
  assert.equal(scene.video.currentTime, 8 - 1 / 24);
  scene.visible(true);
  scene.finishSeek();
  assert.equal(scene.video.currentTime, 0);
});

test("metadata and stage resize synchronize a restored scroll position", () => {
  const scene = setup({ ready: false });
  scene.scroll(600);
  scene.video.duration = 8;
  scene.video.readyState = 4;
  scene.video.emit("loadedmetadata");
  scene.finishSeek();
  assert.equal(scene.video.currentTime, (8 - 1 / 24) / 2);
  scene.stage.offsetHeight = 1200;
  scene.resize();
  scene.finishSeek();
  assert.equal(scene.video.currentTime, 8 - 1 / 24);
});
