const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function createBrowserHarness() {
  let pointerHandler;
  let contextCount = 0;
  let started = 0;

  class FakeAudioContext {
    constructor() {
      contextCount += 1;
      this.currentTime = 0;
      this.state = "running";
      this.sampleRate = 10;
      this.destination = {};
    }

    createBuffer(_channels, length) {
      return {
        getChannelData() {
          return new Float32Array(length);
        },
      };
    }

    createBufferSource() {
      return {
        connect() {},
        start() {
          started += 1;
        },
        stop() {},
      };
    }

    createBiquadFilter() {
      return {
        frequency: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
      };
    }

    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
      };
    }
  }

  const document = {
    addEventListener(type, handler) {
      if (type === "pointerdown") {
        pointerHandler = handler;
      }
    },
  };

  const source = fs.readFileSync("public/click-sound.js", "utf8");
  vm.runInNewContext(source, {
    window: { AudioContext: FakeAudioContext },
    document,
  });

  return {
    click(button, target = { closest: () => null }) {
      pointerHandler({ button, target });
    },
    get contextCount() {
      return contextCount;
    },
    get started() {
      return started;
    },
  };
}

test("plays a block click for a primary mouse click", () => {
  const browser = createBrowserHarness();

  browser.click(0, {
    closest(selector) {
      assert.match(selector, /button/);
      return {};
    },
  });

  assert.equal(browser.contextCount, 1);
  assert.equal(browser.started, 1);
});

test("does not play a block click for a non-primary mouse click", () => {
  const browser = createBrowserHarness();

  browser.click(2, {
    closest() {
      return {};
    },
  });

  assert.equal(browser.contextCount, 0);
  assert.equal(browser.started, 0);
});

test("does not play a block click for a non-interactive element", () => {
  const browser = createBrowserHarness();

  browser.click(0);

  assert.equal(browser.contextCount, 0);
  assert.equal(browser.started, 0);
});
