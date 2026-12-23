/**
 * Falla si queda un color suelto, restos del tema oscuro, letra de fuera o poco contraste.
 * Uso: node scripts/assert_colores.mjs
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const archivos = [];
(function anda(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) anda(p);
    else if (/\.jsx?$/.test(p)) archivos.push(p);
  }
})(join(root, "src"));

function lineasQueCumplen(re) {
  return archivos.flatMap((p) =>
    readFileSync(p, "utf8")
      .split("\n")
      .flatMap((linea, i) => (re.test(linea) ? [`${relative(root, p)}:${i + 1}`] : []))
  );
}

// Ninguna clase de color suelta, ningún resto del tema oscuro
const SUELTO = /dark:|-\[#[0-9a-fA-F]{3,8}\]|(?<![\w-])(?:bg|text|border|ring|divide|accent|from|to)(?:-[trblxy])?-(?:amber|red|green|emerald|blue|sky|indigo|violet|purple|gray|slate|zinc|neutral|orange|teal|cyan)-\d/;
assert.deepEqual(lineasQueCumplen(SUELTO), []);
assert.deepEqual(lineasQueCumplen(/ThemeContext|useTheme|horecaso_theme/), []);

// Texto invisible: mismo color que su fondo, o blanco sobre fondo claro (en la misma lista de clases)
const INVISIBLE = /(?<![\w:-])bg-(verde|rojo|info|aviso|tinta|suave)(?![\w/-])[^'"`]*(?<![\w:-])text-\1(?![\w-])|(?<![\w:-])bg-(?:hoja|campo|toque|fondo|linea|cartel|rojo-fondo|aviso-fondo|info-fondo)(?![\w-])[^'"`]*(?<![\w:-])text-white(?![\w-])/;
assert.deepEqual(lineasQueCumplen(INVISIBLE), []);

// La letra no viene de fuera
assert.ok(!readFileSync(join(root, "index.html"), "utf8").includes("googleapis"));

// Contraste (WCAG), leyendo los --color-* de src/index.css
const css = readFileSync(join(root, "src/index.css"), "utf8");
const color = Object.fromEntries([...css.matchAll(/--color-([a-z-]+):\s*#([0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
const luz = (hex) => {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  assert.ok(color[a] && color[b], `falta el color ${a} o ${b}`);
  const [x, y] = [luz(color[a]), luz(color[b])];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const PARES = [["tinta","hoja"],["tinta","fondo"],["tinta","cartel"],["suave","hoja"],["suave","fondo"],["suave","campo"],
  ["hoja","verde"],["verde","hoja"],["verde","toque"],["rojo","hoja"],["rojo","rojo-fondo"],["hoja","rojo"],
  ["aviso","hoja"],["aviso","aviso-fondo"],["info","info-fondo"]];
for (const [texto, fondo] of PARES) assert.ok(contraste(texto, fondo) >= 4.5, `${texto} sobre ${fondo}`);

console.log("OK colores, letra y contraste");
