// Teclas de andar seguradas (WASD e setas), sem eventos nem renderizacao.
// Se o "keyup" se perde (troca de janela, menu, atalho), a tecla ficaria presa e o passeio nao
// parava; por isso quem perde o foco solta todas.
const KeyState = (function () {
    const CODES = {
        KeyW: "w", ArrowUp: "w", KeyA: "a", ArrowLeft: "a",
        KeyS: "s", ArrowDown: "s", KeyD: "d", ArrowRight: "d"
    };
    const NAMES = {
        w: "w", arrowup: "w", a: "a", arrowleft: "a",
        s: "s", arrowdown: "s", d: "d", arrowright: "d"
    };

    // A tecla fisica vem primeiro: "key" pode mudar entre apertar e soltar (AltGr, acento, IME).
    function direction(event) {
        return CODES[event.code] || NAMES[String(event.key).toLowerCase()];
    }

    function releaseAll(keys) {
        keys.w = keys.a = keys.s = keys.d = keys.shift = false;
    }

    // Atalhos com Ctrl ou Cmd nao andam, e soltam o que estava segurado.
    function press(keys, event) {
        if (event.ctrlKey || event.metaKey) return releaseAll(keys);
        const name = direction(event);
        if (name) keys[name] = true;
        keys.shift = Boolean(event.shiftKey);
    }

    function release(keys, event) {
        const name = direction(event);
        if (name) keys[name] = false;
        keys.shift = Boolean(event.shiftKey);
    }

    return { press, release, releaseAll };
})();

if (typeof module !== "undefined") module.exports = KeyState;
