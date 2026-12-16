// Gera uma imagem PNG grande por movel planejado em docs/marcenaria (usa o Edge sem janela).
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const config = require("../data/drawings.js");
const furniture = require("./desenhos/index.js");
const { page, pixelSize } = require("./desenhos/folha.js");

const BROWSERS = [process.env.BROWSER_PATH,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe"];
const browser = BROWSERS.find(file => file && fs.existsSync(file));
if (!browser) throw new Error("Edge ou Chrome nao encontrado; informe o caminho em BROWSER_PATH.");

const output = path.join(__dirname, "..", config.output);
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "desenhos-"));
fs.mkdirSync(output, { recursive: true });

const SCALE = 2;   // 2 pixels por pixel CSS: a escrita miuda continua legivel ao ampliar

furniture.forEach(item => {
    const html = path.join(temp, item.file + ".html");
    const png = path.join(output, item.file + ".png");
    const size = pixelSize(item);
    fs.writeFileSync(html, page(item));
    execFileSync(browser, ["--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=" + SCALE,
        "--window-size=" + size.width + "," + size.height, "--user-data-dir=" + path.join(temp, "perfil"),
        "--screenshot=" + png, pathToFileURL(html).href], { stdio: "ignore" });
    console.log(path.relative(process.cwd(), png), item.views.length + " vista(s)");
});
fs.rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
