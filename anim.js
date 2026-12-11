const NS = "http://www.w3.org/2000/svg";
const jardin = document.getElementById("jardin");

function crear(tipo, attrs, padre) {
  const el = document.createElementNS(NS, tipo);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  padre.appendChild(el);
  return el;
}
const retraso = (s) => `--d:${s}s`;

function degradado(id, colores) {
  const defs = document.getElementById("colores");
  const g = crear("linearGradient", { id, x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
  colores.forEach((c, i) =>
    crear("stop", { offset: i / (colores.length - 1), "stop-color": c }, g));
  return `url(#${id})`;
}

// Colores: cámbialos aquí
const rosa    = degradado("rosa",    ["#9c1149", "#ee4d86", "#ffb3cc"]);
const naranja = degradado("naranja", ["#c23a00", "#ff7a1a", "#ffc15e"]);
const rojo    = degradado("rojo",    ["#7a0014", "#e0233c", "#ff7b7b"]);
const amarillo= degradado("amarillo",["#e08a00", "#ffc91f", "#fff08a"]);
const blanco  = degradado("blanco",  ["#c9d98a", "#fffaf0", "#ffffff"]);
const lila    = degradado("lila",    ["#a8154f", "#ff8fb6", "#fff0f5"]);
const verde   = degradado("verde",   ["#0f3d22", "#2f8a47", "#6fc46a"]);

function tallo(padre, x, y, base, d, grosor) {
  const camino = `M${base},1010 Q${base},${(y + 1000) / 2} ${x},${y}`;
  crear("path", { d: camino, class: "tallo", pathLength: 1, stroke: "#2f7d3e",
                  "stroke-width": grosor, style: retraso(d) }, padre);
}

function hoja(padre, x, y, giro, largo, d) {
  const g = crear("g", { transform: `translate(${x},${y}) rotate(${giro})` }, padre);
  const h = crear("g", { class: "hoja", style: retraso(d) }, g);
  const a = largo * 0.16;
  crear("path", { d: `M0,0 C${a},${-largo * .3} ${a},${-largo * .7} 0,${-largo} C${-a},${-largo * .7} ${-a},${-largo * .3} 0,0Z`, fill: verde }, h);
  crear("path", { d: `M0,0 L0,${-largo * .85}`, stroke: "#9bd88f", "stroke-width": 1.5, opacity: .6 }, h);
}

function petalo(cabeza, giro, d, dibujar) {
  const g = crear("g", { transform: `rotate(${giro})` }, cabeza);
  dibujar(crear("g", { class: "petalo", style: retraso(d) }, g));
}

// Gerbera: muchos pétalos finos en capas y un centro oscuro
function gerbera(padre, x, y, r, color, d) {
  const c = crear("g", { transform: `translate(${x},${y}) scale(${r / 100})` }, padre);
  [[26, 100, 10, 0], [22, 80, 9, 7], [18, 52, 7, 3]].forEach(([n, largo, ancho, desfase], capa) => {
    for (let i = 0; i < n; i++) {
      petalo(c, (360 / n) * i + desfase, d + capa * .35 + i * .015, (p) => {
        crear("path", { d: `M0,0 C${ancho},${-largo * .3} ${ancho},${-largo * .85} ${ancho * .35},${-largo} Q0,${-largo * .94} ${-ancho * .35},${-largo} C${-ancho},${-largo * .85} ${-ancho},${-largo * .3} 0,0Z`,
                        fill: color, stroke: "rgba(0,0,0,.18)", "stroke-width": .8 }, p);
      });
    }
  });
  const centro = crear("g", { class: "centro", style: retraso(d + 1.2) }, c);
  crear("circle", { r: 25, fill: "#3a1c0c" }, centro);
  for (let i = 1; i < 90; i++) {
    const a = i * 2.39996, rr = 2.5 * Math.sqrt(i);
    crear("circle", { cx: rr * Math.cos(a), cy: rr * Math.sin(a), r: 1.7,
                      fill: i > 60 ? "#ffc933" : "#8a4a1c" }, centro);
  }
}

// Lirio: seis pétalos en punta, pecas y estambres
function lirio(padre, x, y, r, color, d, giro) {
  const c = crear("g", { transform: `translate(${x},${y}) rotate(${giro}) scale(${r / 100})` }, padre);
  [1, 3, 5, 0, 2, 4].forEach((i, orden) => {
    const ancho = i % 2 ? 27 : 38;
    petalo(c, i * 60, d + orden * .15, (p) => {
      crear("path", { d: `M0,0 C${ancho * .5},-15 ${ancho},-50 ${ancho * .55},-82 Q10,-105 0,-118 Q-10,-105 ${-ancho * .55},-82 C${-ancho},-50 ${-ancho * .5},-15 0,0Z`,
                      fill: color, stroke: "rgba(120,20,60,.35)", "stroke-width": 1 }, p);
      crear("path", { d: "M0,-4 Q3,-55 0,-100", stroke: "#a9bf5a", "stroke-width": 2, fill: "none", opacity: .7 }, p);
      [[-7, -28], [8, -33], [-11, -42], [5, -47], [12, -52], [-5, -56]].forEach(([px, py]) =>
        crear("circle", { cx: px, cy: py, r: 1.8, fill: "#8c1c4a", opacity: .75 }, p));
    });
  });
  const e = crear("g", { class: "centro", style: retraso(d + 1.1) }, c);
  [-75, -45, -15, 15, 45, 75].forEach((a) => {
    const g = crear("g", { transform: `rotate(${a})` }, e);
    crear("path", { d: "M0,0 Q10,-35 3,-64", stroke: "#e8f2b8", "stroke-width": 2.2, fill: "none" }, g);
    crear("ellipse", { cx: 3, cy: -66, rx: 8, ry: 3.5, fill: "#b5551d" }, g);
  });
  crear("circle", { r: 7, fill: "#b8cf62" }, e);
}

function planta(x, y, base, d, dibujarFlor, ritmo) {
  const g = crear("g", { class: "mecer", style: `--d:-${d}s;--t:${ritmo}s` }, jardin);
  tallo(g, x, y, base, d, 9);
  const my = (y + 1000) / 2;
  hoja(g, (x + base) / 2, my + 90, x < 500 ? -48 : 48, 140, d + 1);
  dibujarFlor(g, d + 1.6);
}

// Portada: ramitos en las esquinas
document.querySelectorAll(".esquina").forEach((svg) => {
  [[-60, 190], [8, 165], [-130, 160], [40, 130]].forEach(([giro, largo], i) =>
    hoja(svg, 55, 55, giro + 180, largo, .1 + i * .1));
  gerbera(svg, 72, 72, 78, rosa, .3);
  lirio(svg, 172, 52, 62, blanco, .7, 20);
  gerbera(svg, 50, 172, 48, naranja, 1);
});

function florecer() {
  // Hojas del fondo
  for (let i = 0; i < 26; i++) {
    hoja(jardin, 330 + (i * 97) % 340, 1010, -55 + (i * 41) % 110, 140 + (i * 53) % 190, .2 + (i % 8) * .2);
  }

  // Ramo: planta(x, y, baseDelTallo, retraso, flor, ritmo)
  planta(500, 345, 500, .3, (g, d) => lirio(g, 500, 345, 105, blanco, d, 0), 4.5);
  planta(305, 425, 455, .7, (g, d) => gerbera(g, 305, 425, 108, rosa, d), 5);
  planta(698, 430, 545, 1.0, (g, d) => gerbera(g, 698, 430, 108, naranja, d), 5.5);
  planta(185, 615, 425, 1.4, (g, d) => lirio(g, 185, 615, 92, lila, d, -20), 4.8);
  planta(815, 620, 575, 1.7, (g, d) => lirio(g, 815, 620, 92, lila, d, 20), 5.2);
  planta(485, 560, 490, 2.0, (g, d) => gerbera(g, 485, 560, 110, rojo, d), 6);
  planta(335, 720, 465, 2.4, (g, d) => gerbera(g, 335, 720, 82, amarillo, d), 4.6);
  planta(662, 722, 535, 2.7, (g, d) => lirio(g, 662, 722, 82, blanco, d, 15), 5.8);

  // Luciérnagas
  for (let i = 0; i < 35; i++) {
    crear("circle", { class: "luz", cx: (i * 283) % 1000, cy: 300 + (i * 167) % 680, r: 2 + (i % 3),
                      fill: "#fff3a6", style: `--d:${(i % 11) * .6}s;--t:${4 + (i % 5)}s` }, jardin);
  }
}

// Música y letra
const cancion = document.getElementById("cancion");
const letra = document.getElementById("letra");
const reloj = document.getElementById("reloj");
const modoTiempos = location.search.includes("tiempos");
reloj.hidden = !modoTiempos;

// Al tocar "Abrir": brotan las flores y empieza la canción
document.getElementById("abrir").onclick = () => {
  document.body.classList.add("abierto");
  florecer();
  cancion.play().catch(() => console.log("Falta el archivo sound/vivo.mp3"));
};

cancion.ontimeupdate = () => {
  const t = cancion.currentTime;
  if (modoTiempos) reloj.textContent = Math.floor(t) + " s";
  const actual = [...LETRA].reverse().find((l) => t >= l.t);
  const visible = actual && t < actual.t + 6;
  if (visible) letra.textContent = actual.texto;
  letra.style.opacity = visible ? 1 : 0;
};

// En celular (pantalla vertical) el ramo se ve más grande
function ajustar() {
  jardin.setAttribute("viewBox", innerWidth < innerHeight ? "70 0 860 1000" : "0 0 1000 1000");
}
addEventListener("resize", ajustar);
ajustar();
