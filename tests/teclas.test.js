const test = require("node:test");
const assert = require("node:assert");
const KeyState = require("../src/interaction/key-state.js");

const idle = () => ({ w: false, a: false, s: false, d: false, shift: false });

test("apertar e soltar anda e para", () => {
    const keys = idle();
    KeyState.press(keys, { code: "KeyW", key: "w" });
    assert.strictEqual(keys.w, true);
    KeyState.release(keys, { code: "KeyW", key: "w" });
    assert.deepStrictEqual(keys, idle());
});

test("soltar para mesmo que o caractere mude no meio", () => {
    const keys = idle();
    KeyState.press(keys, { code: "KeyA", key: "a" });
    KeyState.release(keys, { code: "KeyA", key: "Dead" });
    assert.strictEqual(keys.a, false);
});

test("perder o foco solta tudo", () => {
    const keys = idle();
    KeyState.press(keys, { code: "ArrowUp", key: "ArrowUp", shiftKey: true });
    KeyState.releaseAll(keys);
    assert.deepStrictEqual(keys, idle());
});

test("atalho com Ctrl ou Cmd nao deixa tecla presa", () => {
    const keys = idle();
    KeyState.press(keys, { code: "KeyD", key: "d" });
    KeyState.press(keys, { code: "KeyS", key: "s", metaKey: true });
    assert.deepStrictEqual(keys, idle());
});
