// Uma vista de um movel vira uma folha SVG em milimetros.
const config = require("../../data/drawings.js");
const { cm } = require("./model.js");

const esc = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const label = (x, y, value, size, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${esc(value)}</text>`;
const line = (x1, y1, x2, y2, width = 0.18, extra = "") =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#222" stroke-width="${width}" ${extra}/>`;
const box = (x, y, width, height, fill) =>
    `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${width.toFixed(2)}" height="${height.toFixed(2)}" fill="${fill}" stroke="#222" stroke-width="0.2"/>`;

function bounds(view) {
    const rects = view.items.filter(i => i.type === "rect");
    const xs = rects.flatMap(r => [r.x0, r.x1]).concat(view.chainsX.flat());
    const ys = rects.flatMap(r => [r.y0, r.y1]).concat(view.chainsY.left.flat(), view.chainsY.right.flat());
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

// Maior escala padrao em que o desenho e as cotas cabem na area.
function fit(view) {
    const area = bounds(view);
    const { drawing, dimension, scales } = config;
    const side = list => list.length ? dimension.first + dimension.step * list.length : 4;
    const free = {
        width: drawing.width - side(view.chainsY.left) - side(view.chainsY.right),
        height: drawing.height - side(view.chainsX) - 6
    };
    const scale = scales.find(s => (area.x1 - area.x0) * 1000 / s <= free.width && (area.y1 - area.y0) * 1000 / s <= free.height)
        || scales[scales.length - 1];
    return { box: area, scale, side };
}

function drawingSvg(view) {
    const { box: area, scale, side } = fit(view);
    const { drawing, dimension, colors } = config;
    const mm = meters => meters * 1000 / scale;
    const used = side(view.chainsY.left) + mm(area.x1 - area.x0) + side(view.chainsY.right);
    const left = drawing.x + (drawing.width - used) / 2 + side(view.chainsY.left);
    const bottom = drawing.y + 4 + mm(area.y1 - area.y0);
    const X = x => +(left + mm(x - area.x0)).toFixed(2);
    const Y = y => +(bottom - mm(y - area.y0)).toFixed(2);
    const out = [];

    view.items.filter(i => i.type === "rect").forEach(r =>
        out.push(box(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1), colors[r.fill])));

    view.items.filter(i => i.type === "text").forEach(item => {
        // Vao estreito ou baixo: letra menor.
        const tight = item.clear && (mm(item.clear.width) < 16 || mm(item.clear.height) < 3.4 * item.lines.length);
        const size = dimension.text * (tight ? 0.75 : 1);
        item.lines.forEach((value, i) => out.push(label(X(item.x), Y(item.y) + (i - (item.lines.length - 1) / 2) * size * 1.12 + size * 0.35,
            value, size, `text-anchor="middle"` + (item.light ? ` fill="#fff"` : ""))));
    });

    // Cotas horizontais, abaixo do desenho.
    view.chainsX.forEach((points, level) => {
        const y = bottom + dimension.first + dimension.step * level;
        out.push(line(X(points[0]), y, X(points[points.length - 1]), y));
        points.forEach(p => out.push(line(X(p), y - 1.6, X(p), y + 1.6, 0.3)));
        points.slice(1).forEach((p, i) => {
            const narrow = mm(p - points[i]) < 8;
            out.push(label((X(points[i]) + X(p)) / 2, narrow ? y + 2.8 : y - 0.8, cm(p - points[i]),
                narrow ? 1.9 : dimension.text, `text-anchor="middle"`));
        });
    });

    // Cotas verticais, dos dois lados.
    const vertical = (chains, origin, direction) => chains.forEach((points, level) => {
        const x = origin + direction * (dimension.first + dimension.step * level);
        out.push(line(x, Y(points[0]), x, Y(points[points.length - 1])));
        points.forEach(p => out.push(line(x - 1.6, Y(p), x + 1.6, Y(p), 0.3)));
        points.slice(1).forEach((p, i) => {
            const y = (Y(points[i]) + Y(p)) / 2;
            const narrow = mm(p - points[i]) < 6;
            const at = narrow ? x + direction * 2.8 : x - 0.8;
            out.push(label(at, y, cm(p - points[i]), narrow ? 1.8 : dimension.text, `text-anchor="middle" transform="rotate(-90 ${at} ${y})"`));
        });
    });
    vertical(view.chainsY.left, X(area.x0), -1);
    vertical(view.chainsY.right, X(area.x1), 1);

    if (area.y0 === 0) out.push(line(X(area.x0) - 3, Y(0), X(area.x1) + 3, Y(0), 0.8));
    if (area.y1 >= config.ceiling - 0.001) {
        out.push(line(X(area.x0) - 3, Y(config.ceiling), X(area.x1) + 3, Y(config.ceiling), 0.5, `stroke-dasharray="3 1.5"`));
        out.push(label(X(area.x0), Y(config.ceiling) - 1.2, "teto " + cm(config.ceiling), 2.4));
    }
    return { svg: out.join(""), scale };
}

// Planta do comodo: paredes com a medida de cada trecho e o movel destacado.
function planSvg(plan, area) {
    const xs = plan.walls.map(p => p[0]);
    const zs = plan.walls.map(p => p[1]);
    const x0 = Math.min(...xs);
    const z0 = Math.min(...zs);
    const scale = Math.min((area.width - 16) / (Math.max(...xs) - x0), (area.height - 14) / (Math.max(...zs) - z0));
    const X = x => +(area.x + 8 + (x - x0) * scale).toFixed(2);
    const Z = z => +(area.y + 7 + (z - z0) * scale).toFixed(2);
    const out = plan.furniture.map(f => box(X(f.x0), Z(f.z0), (f.x1 - f.x0) * scale, (f.z1 - f.z0) * scale, config.colors.wood));
    out.push(`<polygon points="${plan.walls.map(([x, z]) => X(x) + "," + Z(z)).join(" ")}" fill="none" stroke="#222" stroke-width="0.9"/>`);
    if (plan.door) {
        out.push(`<line x1="${X(plan.door.x0)}" y1="${Z(plan.door.z)}" x2="${X(plan.door.x1)}" y2="${Z(plan.door.z)}" stroke="#fff" stroke-width="1.6"/>`);
        out.push(label((X(plan.door.x0) + X(plan.door.x1)) / 2, Z(plan.door.z) + 0.8, "porta", 2.2, `text-anchor="middle"`));
    }
    // Sentido do contorno, para escrever cada medida do lado de fora.
    const turn = Math.sign(plan.walls.reduce((sum, [x, z], i) => {
        const [nx, nz] = plan.walls[(i + 1) % plan.walls.length];
        return sum + x * nz - nx * z;
    }, 0));
    plan.walls.forEach(([x, z], i) => {
        const [nx, nz] = plan.walls[(i + 1) % plan.walls.length];
        const size = Math.hypot(nx - x, nz - z);
        if (size < 0.3) return;
        const mx = (X(x) + X(nx)) / 2 + (nz - z) / size * turn * 3;
        const mz = (Z(z) + Z(nz)) / 2 - (nx - x) / size * turn * 3;
        const rotate = Math.abs(nz - z) > Math.abs(nx - x) ? `transform="rotate(-90 ${mx} ${mz})"` : "";
        out.push(label(mx, mz + 0.8, cm(size), 2.4, `text-anchor="middle" ${rotate}`));
    });
    return out.join("");
}

function wrap(value, limit) {
    return value.split(" ").reduce((rows, word) => {
        const last = rows[rows.length - 1];
        if (last && (last + " " + word).length <= limit) rows[rows.length - 1] = last + " " + word;
        else rows.push(word);
        return rows;
    }, []);
}

function sheet(furniture, view, number) {
    const { paper } = config;
    const drawn = drawingSvg(view);
    const out = [
        label(8, 11, furniture.title, 6, `font-weight="bold"`),
        label(8, 18, `${view.name} · escala 1:${drawn.scale} em A3 · medidas em centímetros`, 3.4),
        label(8, 24, `${furniture.room} · pé-direito considerado ${cm(config.ceiling)} · largura da parede/peça ${cm(furniture.wall)}`, 3.4),
        label(paper.width - 8, 11, `folha ${number} de ${furniture.views.length}`, 3.4, `text-anchor="end"`),
        label(paper.width - 8, 18, "Medidas do projeto: CONFERIR NO LOCAL antes de cortar", 3.4, `text-anchor="end" font-weight="bold" fill="#a11"`),
        drawn.svg,
        line(8, 222, paper.width - 8, 222, 0.3),
        label(8, 228, "Planta do ambiente (norte para cima)", 3.2, `font-weight="bold"`),
        planSvg(furniture.plan, { x: 6, y: 230, width: 104, height: 62 }),
        label(122, 228, "Profundidades", 3.2, `font-weight="bold"`),
        ...furniture.depths.flatMap(([name, value], i) => [
            label(122, 235 + i * 6, name, 3), label(208, 235 + i * 6, cm(value), 3, `text-anchor="end" font-weight="bold"`)]),
        label(220, 228, "Observações", 3.2, `font-weight="bold"`)
    ];
    let y = 235;
    furniture.notes.forEach(note => {
        const rows = wrap(note, 112);
        rows.forEach((row, i) => out.push(label(i ? 222.5 : 220, y + i * 4.4, (i ? "" : "• ") + row, 3)));
        y += rows.length * 4.4 + 2;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${paper.width}mm" height="${paper.height}mm" `
        + `viewBox="0 0 ${paper.width} ${paper.height}" font-family="Arial, sans-serif" fill="#111">${out.join("")}</svg>`;
}

// Todas as vistas do movel empilhadas numa unica imagem (fechado em cima, aberto embaixo).
function page(furniture) {
    const { paper } = config;
    const sheets = furniture.views.map((view, i) => sheet(furniture, view, i + 1));
    return `<!doctype html><meta charset="utf-8"><title>${esc(furniture.title)}</title>`
        + `<style>body{margin:0;background:#fff}svg{display:block}</style>${sheets.join("")}`;
}

// Tamanho da pagina empilhada, em pixels CSS (96 por polegada).
function pixelSize(furniture) {
    const { paper } = config;
    const px = mm => Math.ceil(mm / 25.4 * 96);
    return { width: px(paper.width), height: px(paper.height * furniture.views.length) };
}

module.exports = { page, pixelSize, sheet, bounds, fit };
