const test = require("node:test");
const assert = require("node:assert");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const assets = [...html.matchAll(/(?:<script src=|<link rel="stylesheet" href=)"(?!https?:)([^"]+)"/g)].map(m => m[1]);

// Falhou? Rode: python tools/bundle_single_file.py
test("cada arquivo do tour leva a versao do conteudo atual", () => {
    assert.ok(assets.length > 0);
    assets.forEach(asset => {
        const [file, version] = asset.split("?v=");
        const content = fs.readFileSync(path.join(root, file), "latin1").replace(/\r\n/g, "\n");
        const expected = crypto.createHash("sha1").update(content, "latin1").digest("hex").slice(0, 8);
        assert.strictEqual(version, expected, file);
    });
});
