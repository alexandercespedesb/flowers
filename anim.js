const NS = "http://www.w3.org/2000/svg";
const jardin = document.getElementById("jardin");

function crear(tipo, attrs, padre) {
  const el = document.createElementNS(NS, tipo);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  padre.appendChild(el);
  return el;
}

// Azar "fijo": las flores salen irregulares pero iguales cada vez
let semilla = 7;
const azar = (a = 0, b = 1) => a + ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * (b - a);

// Colores (de la base a la punta): cámbialos aquí
const GERBERA = {
  coral:    ["#7c1220", "#d8434a", "#f27c74", "#ffc2b4"],
  rosa:     ["#7d1747", "#cf4c83", "#ee8cb0", "#ffd3e0"],
  durazno:  ["#9a3305", "#e8742c", "#f8a561", "#ffd9ac"],
  crema:    ["#b4760c", "#efbd45", "#fbdc86", "#fff3cc"],
};
const LIRIO = {
  blanco: ["#b9c56a", "#f3ecd8", "#fffaf2", "#f6e9e6"],
  rosado: ["#9d1e55", "#d96590", "#f6b8cc", "#fff1f3"],
};

function lienzo(tam, pintar) {
  const c = document.createElement("canvas");
  c.width = c.height = tam * 1.6;
  const x = c.getContext("2d");
  x.scale(1.6, 1.6);
  x.translate(tam / 2, tam / 2);
  x.lineCap = "round";
  pintar(x);
  return c.toDataURL();
}

function degradado(x, y0, y1, colores) {
  const g = x.createLinearGradient(0, y0, 0, y1);
  colores.forEach((c, i) => g.addColorStop(i / (colores.length - 1), c));
  return g;
}

// Un pétalo con sombra, luz lateral y nervaduras
function pintarPetalo(x, giro, L, W, colores, o = {}) {
  const curva = o.curva || 0, punta = o.punta || 0;
  const forma = new Path2D();
  forma.moveTo(0, 0);
  forma.bezierCurveTo(W * .35, -L * .12, W * 1.15, -L * .45, W * (punta ? .5 : .75) + curva * .6, -L * .8);
  forma.quadraticCurveTo(W * (punta ? .12 : .55) + curva, -L * (punta ? .93 : 1.02), curva, -L * (punta ? 1 : .96));
  forma.quadraticCurveTo(-W * (punta ? .12 : .55) + curva, -L * (punta ? .93 : 1.02), -W * (punta ? .5 : .75) + curva * .6, -L * .8);
  forma.bezierCurveTo(-W * 1.15, -L * .45, -W * .35, -L * .12, 0, 0);

  x.save();
  x.rotate(giro);
  x.shadowColor = "rgba(30,0,10,.45)";
  x.shadowBlur = 11;
  x.shadowOffsetY = 3;
  x.fillStyle = degradado(x, 0, -L, colores);
  x.fill(forma);
  x.shadowColor = "transparent";
  x.clip(forma);

  const lado = x.createLinearGradient(-W, 0, W, 0);
  lado.addColorStop(0, "rgba(60,0,20,.28)");
  lado.addColorStop(.45, "rgba(255,255,255,.14)");
  lado.addColorStop(.55, "rgba(60,0,20,.06)");
  lado.addColorStop(1, "rgba(255,255,255,.12)");
  x.fillStyle = lado;
  x.fillRect(-W * 2, -L * 1.1, W * 4, L * 1.2);

  for (let i = -4; i <= 4; i++) {
    x.beginPath();
    x.moveTo(i * W * .04, 0);
    x.quadraticCurveTo(i * W * .3 + azar(-2, 2), -L * .5, i * W * .13 + curva + azar(-2, 2), -L * azar(.75, .98));
    x.strokeStyle = i % 2 ? "rgba(255,255,255,.22)" : "rgba(90,10,40,.16)";
    x.lineWidth = azar(.5, 1.3);
    x.stroke();
  }
  if (o.nervio) {
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(curva * .3, -L * .55, curva, -L * .93);
    x.strokeStyle = o.nervio;
    x.lineWidth = 3.5;
    x.stroke();
  }
  for (let i = 0; i < (o.pecas || 0); i++) {
    x.beginPath();
    x.ellipse(azar(-W * .5, W * .5), -L * azar(.15, .55), azar(.9, 2.4), azar(1.2, 3.2), 0, 0, 7);
    x.fillStyle = `rgba(125,20,60,${azar(.45, .85)})`;
    x.fill();
  }
  x.restore();
}

function punto(x, cx, cy, r, color) {
  x.beginPath();
  x.arc(cx, cy, r, 0, 7);
  x.fillStyle = color;
  x.fill();
}

function capasGerbera(colores) {
  const corona = (n, largo, ancho, desfase) => lienzo(480, (x) => {
    for (let i = 0; i < n; i++) {
      pintarPetalo(x, (i / n) * 6.283 + desfase + azar(-.06, .06), largo * azar(.88, 1.05),
                   ancho * azar(.85, 1.1), colores, { curva: azar(-9, 9) });
    }
  });
  const centro = lienzo(480, (x) => {
    for (let i = 0; i < 60; i++) {
      pintarPetalo(x, (i / 60) * 6.283 + azar(-.05, .05), azar(58, 74), 4, colores.slice(1), {});
    }
    const g = x.createRadialGradient(-8, -10, 4, 0, 0, 50);
    g.addColorStop(0, "#6d7a1e");
    g.addColorStop(.35, "#3b1708");
    g.addColorStop(1, "#1c0903");
    punto(x, 0, 0, 48, g);
    for (let i = 1; i < 330; i++) {
      const a = i * 2.39996, r = 2.6 * Math.sqrt(i);
      const px = r * Math.cos(a), py = r * Math.sin(a);
      const anillo = r > 28 && r < 43;
      punto(x, px + 1, py + 1.5, anillo ? 2.6 : 1.9, "rgba(0,0,0,.5)");
      punto(x, px, py, anillo ? azar(1.6, 2.7) : 1.7,
            anillo ? (azar() > .4 ? "#f2b632" : "#ffe08a") : r < 18 ? "#8d9430" : "#7a3b16");
    }
  });
  return [corona(34, 218, 17, 0), corona(30, 170, 17, .1), corona(26, 112, 13, .05), centro];
}

function capasLirio(colores) {
  const trio = (desfase, L, W) => lienzo(480, (x) => {
    for (let i = 0; i < 3; i++) {
      pintarPetalo(x, (i / 3) * 6.283 + desfase + azar(-.08, .08), L * azar(.93, 1.04), W, colores,
                   { punta: 1, curva: azar(-24, 24), nervio: "rgba(150,165,60,.55)", pecas: 34 });
    }
  });
  const estambres = lienzo(480, (x) => {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 55);
    g.addColorStop(0, "rgba(160,180,50,.85)");
    g.addColorStop(1, "rgba(160,180,50,0)");
    punto(x, 0, 0, 55, g);
    x.shadowColor = "rgba(30,0,10,.5)";
    x.shadowBlur = 6;
    x.shadowOffsetY = 5;
    [-1.5, -.95, -.4, .2, .75, 1.35, 0].forEach((a, i) => {
      const L = i === 6 ? 142 : azar(105, 132);
      const fx = Math.sin(a) * L, fy = -Math.cos(a) * L * .85;
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(fx * .25, fy * .9 - 22, fx, fy);
      x.strokeStyle = "#dbe5a4";
      x.lineWidth = i === 6 ? 5 : 3;
      x.stroke();
      if (i === 6) {
        punto(x, fx, fy, 7, "#8f9d3c");
      } else {
        x.save();
        x.translate(fx, fy);
        x.rotate(a + azar(1, 1.8));
        x.beginPath();
        x.ellipse(0, 0, 14, 5, 0, 0, 7);
        x.fillStyle = "#8a3410";
        x.fill();
        for (let k = 0; k < 14; k++) punto(x, azar(-11, 11), azar(-3, 3), 1.3, "#d8752a");
        x.restore();
      }
    });
  });
  return [trio(0, 222, 52), trio(1.047, 208, 68), estambres];
}

function imagenHoja() {
  return lienzo(480, (x) => {
    x.translate(0, 230);
    pintarPetalo(x, 0, 450, 48, ["#0c2616", "#1f5531", "#397947", "#6ea263"],
                 { punta: 1, curva: azar(-35, 35), nervio: "rgba(190,225,150,.45)" });
  });
}
const HOJAS = [imagenHoja(), imagenHoja(), imagenHoja()];

function imagen(padre, href, clase, d) {
  const g = crear("g", { class: clase, style: `--d:${d}s` }, padre);
  crear("image", { href, x: -240, y: -240, width: 480, height: 480 }, g);
}

function hoja(padre, x, y, giro, largo, d) {
  const e = largo / 450;
  const g = crear("g", { transform: `translate(${x},${y}) rotate(${giro}) scale(${e})` }, padre);
  const h = crear("g", { class: "hoja", style: `--d:${d}s` }, g);
  crear("image", { href: HOJAS[Math.abs(Math.round(giro + largo)) % 3], x: -240, y: -470, width: 480, height: 480 }, h);
}

function flor(padre, capas, x, y, r, d, giro) {
  const g = crear("g", { transform: `translate(${x},${y}) rotate(${giro}) scale(${r / 218},${r / 232})` }, padre);
  capas.forEach((c, i) => imagen(g, c, "petalo", d + i * .3));
}
const gerbera = (p, x, y, r, tono, d, giro = 0) => flor(p, capasGerbera(GERBERA[tono]), x, y, r, d, giro);
const lirio = (p, x, y, r, tono, d, giro = 0) => flor(p, capasLirio(LIRIO[tono]), x, y, r, d, giro);

// Peonía: pétalos anchos, de borde ondulado, en forma de copa
const PEONIA = {
  rosada: ["#8e2a52", "#d86f95", "#f2a9c0", "#fde0e7"],
  marfil: ["#b9707a", "#eeb9bd", "#fbded9", "#fff7f1"],
};

function petaloPeonia(x, giro, dist, L, W, colores) {
  const p = new Path2D();
  p.moveTo(0, 0);
  p.bezierCurveTo(W * .5, -L * .1, W * 1.15, -L * .45, W, -L * .78);
  let px = W, py = -L * .78;
  for (let i = 1; i <= 5; i++) {
    const t = i / 5, nx = W - 2 * W * t;
    const ny = -L * (.78 + .22 * Math.sin(t * Math.PI)) + (i < 5 ? azar(-L * .05, L * .05) : 0);
    p.quadraticCurveTo((px + nx) / 2, Math.min(py, ny) - L * azar(.03, .11), nx, ny);
    px = nx; py = ny;
  }
  p.bezierCurveTo(-W * 1.15, -L * .45, -W * .5, -L * .1, 0, 0);

  x.save();
  x.rotate(giro);
  x.translate(0, -dist);
  x.shadowColor = "rgba(70,5,30,.4)";
  x.shadowBlur = 14;
  x.shadowOffsetY = 2;
  x.fillStyle = degradado(x, 0, -L, colores);
  x.fill(p);
  x.shadowColor = "transparent";
  x.strokeStyle = "rgba(255,240,244,.55)";
  x.lineWidth = 1.2;
  x.stroke(p);
  x.clip(p);
  for (let i = -6; i <= 6; i++) {
    x.beginPath();
    x.moveTo(i * W * .03, 0);
    x.quadraticCurveTo(i * W * .12, -L * .5, i * W * .16 + azar(-4, 4), -L * azar(.7, 1));
    x.strokeStyle = i % 2 ? "rgba(255,255,255,.25)" : "rgba(140,30,70,.14)";
    x.lineWidth = azar(.6, 1.5);
    x.stroke();
  }
  x.restore();
}

function capasPeonia(colores) {
  const corona = (n, dist, L, W, desfase, tonos) => lienzo(480, (x) => {
    for (let i = 0; i < n; i++) {
      petaloPeonia(x, (i / n) * 6.283 + desfase + azar(-.15, .15), dist, L * azar(.9, 1.08), W * azar(.88, 1.1), tonos);
    }
  });
  const corazon = lienzo(480, (x) => {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 62);
    g.addColorStop(0, "rgba(130,25,55,.75)");
    g.addColorStop(1, "rgba(130,25,55,0)");
    punto(x, 0, 0, 62, g);
    for (let i = 0; i < 110; i++) {
      const a = azar(0, 6.283), r = azar(12, 52);
      const px = r * Math.cos(a), py = r * Math.sin(a) * .9;
      x.beginPath();
      x.moveTo(px * .2, py * .2);
      x.quadraticCurveTo(px * .5, py * .8 - 5, px, py);
      x.strokeStyle = "#eeb350";
      x.lineWidth = 1.3;
      x.stroke();
      punto(x, px + 1, py + 2, 3, "rgba(100,20,30,.5)");
      punto(x, px, py, azar(2, 3.6), azar() > .4 ? "#f6bf38" : "#ffe58f");
    }
    [-7, 0, 7].forEach((dx) => punto(x, dx, dx ? 3 : -5, 7, "#b8365f"));
  });
  return [
    corona(7, 22, 192, 118, 0, colores),
    corona(6, 18, 156, 102, .5, colores),
    corona(7, 40, 90, 68, .1, colores),
    corona(8, 30, 50, 40, .45, colores),
    corazon,
  ];
}
const peonia = (p, x, y, r, tono, d, giro = 0) => flor(p, capasPeonia(PEONIA[tono]), x, y, r, d, giro);

function tallo(padre, x, y, base, d, grosor) {
  const camino = `M${base},1020 Q${base},${(y + 1000) / 2} ${x},${y}`;
  [["#1d4a27", grosor], ["#4f8a45", grosor * .5]].forEach(([color, ancho]) =>
    crear("path", { d: camino, class: "tallo", pathLength: 1, stroke: color,
                    "stroke-width": ancho, style: `--d:${d}s` }, padre));
}

// Flor nube: ramitas finas llenas de florcitas blancas
function imagenNube() {
  return lienzo(480, (x) => {
    const florcita = (cx, cy) => {
      const r = azar(4.5, 7.5);
      x.shadowColor = "rgba(255,255,255,.45)";
      x.shadowBlur = 6;
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + azar(0, .6);
        punto(x, cx + Math.cos(a) * r * .6, cy + Math.sin(a) * r * .6, r * .55, azar() > .3 ? "#fdfbf6" : "#e6e4de");
      }
      x.shadowBlur = 0;
      punto(x, cx, cy, r * .28, "#cfd9a0");
    };
    const rama = (px, py, a, largo, nivel) => {
      const fx = px + Math.sin(a) * largo, fy = py - Math.cos(a) * largo;
      x.beginPath();
      x.moveTo(px, py);
      x.quadraticCurveTo((px + fx) / 2 + azar(-9, 9), (py + fy) / 2, fx, fy);
      x.strokeStyle = "#6f9466";
      x.lineWidth = nivel * .7 + .4;
      x.stroke();
      if (nivel === 0) return florcita(fx, fy);
      [-.6, 0, .6].forEach((da) => rama(fx, fy, a + da + azar(-.3, .3), largo * azar(.55, .9), nivel - 1));
    };
    rama(0, 232, 0, 150, 3);
  });
}

// x, y = base de la ramita
function nube(url, x, y, giro, escala, d) {
  const g = crear("g", { class: "mecer", style: `--d:-${d}s;--t:5.5s` }, jardin);
  tallo(g, x, y, 500, d, 5);
  const e = crear("g", { transform: `translate(${x},${y}) rotate(${giro}) scale(${escala}) translate(0,-232)` }, g);
  imagen(e, url, "petalo", d + 1.2);
}

function planta(x, y, base, d, dibujarFlor, ritmo) {
  const g = crear("g", { class: "mecer", style: `--d:-${d}s;--t:${ritmo}s` }, jardin);
  tallo(g, x, y, base, d, 11);
  hoja(g, (x + base) / 2, (y + 1000) / 2 + 100, x < 500 ? -42 : 42, 190, d + 1);
  dibujarFlor(g, d + 1.4);
}

function florecer() {
  // Follaje del fondo
  for (let i = 0; i < 24; i++) {
    hoja(jardin, 380 + (i * 97) % 240, 1030, -62 + (i * 41) % 124, 210 + (i * 53) % 220, .2 + (i % 8) * .15);
  }
  // Nubes (detrás de las demás flores)
  const nubes = [imagenNube(), imagenNube(), imagenNube()];
  [[390, 490, -30, .75], [610, 490, 30, .75], [455, 460, -10, .66], [550, 460, 12, .66],
   [310, 580, -52, .74], [690, 580, 52, .74], [300, 700, -76, .7], [700, 700, 76, .7],
   [400, 620, -35, .75], [600, 620, 35, .75], [420, 780, -60, .72], [580, 780, 60, .72]].forEach(([x, y, giro, e], i) =>
    nube(nubes[i % 3], x, y, giro, e, .5 + i * .15));

  // Peonías de los costados (detrás, para que sus tallos no tapen)
  planta(196, 468, 445, 1.6, (g, d) => peonia(g, 196, 468, 90, "marfil", d, -12), 5.3);
  planta(808, 472, 555, 1.9, (g, d) => peonia(g, 808, 472, 90, "rosada", d, 12), 5.7);

  // Ramo: planta(x, y, baseDelTallo, retraso, flor, ritmo)
  planta(500, 355, 500, .3, (g, d) => lirio(g, 500, 355, 128, "blanco", d, 4), 5);
  planta(318, 440, 455, .6, (g, d) => gerbera(g, 318, 440, 118, "rosa", d, -14), 5.4);
  planta(688, 445, 545, .9, (g, d) => gerbera(g, 688, 445, 118, "durazno", d, 14), 5.8);
  planta(190, 610, 430, 1.2, (g, d) => lirio(g, 190, 610, 112, "rosado", d, -28), 5.2);
  planta(812, 615, 570, 1.5, (g, d) => lirio(g, 812, 615, 112, "rosado", d, 26), 5.6);
  planta(492, 550, 490, 1.8, (g, d) => gerbera(g, 492, 550, 134, "coral", d, 0), 6.2);
  planta(335, 705, 465, 2.1, (g, d) => gerbera(g, 335, 705, 96, "crema", d, -18), 5);
  planta(665, 710, 535, 2.4, (g, d) => lirio(g, 665, 710, 106, "blanco", d, 20), 6);

  // Peonías
  planta(500, 708, 500, 2.7, (g, d) => peonia(g, 500, 708, 112, "rosada", d, 0), 6.4);
}

// Portada: ramitos en las esquinas
document.querySelectorAll(".esquina").forEach((svg) => {
  [[110, 220], [155, 190], [70, 200], [190, 150]].forEach(([giro, largo], i) =>
    hoja(svg, 40, 40, giro, largo, .1 + i * .1));
  gerbera(svg, 70, 72, 88, "coral", .3, -10);
  lirio(svg, 178, 52, 78, "blanco", .6, 22);
  peonia(svg, 52, 184, 62, "marfil", .9, 12);
});

// Luciérnagas (se quedan igual en la portada y con las flores)
const luces = document.getElementById("luces");
for (let i = 0; i < 40; i++) {
  crear("circle", { class: "luz", cx: (i * 283) % 1000, cy: 150 + (i * 167) % 830, r: 1.5 + (i % 3),
                    fill: "#ffe9a8", style: `--d:${(i % 11) * .6}s;--t:${4 + (i % 5)}s` }, luces);
}

// Música y letra
const cancion = document.getElementById("cancion");
const letra = document.getElementById("letra");
const reloj = document.getElementById("reloj");
const modoTiempos = location.search.includes("tiempos");
reloj.hidden = !modoTiempos;

// Al tocar "Abrir": brotan las flores y empieza la canción
document.getElementById("abrir").onclick = () => {
  if (document.body.classList.contains("abierto")) return;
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
  jardin.setAttribute("viewBox", innerWidth < innerHeight ? "60 0 880 1000" : "0 0 1000 1000");
}
addEventListener("resize", ajustar);
ajustar();
