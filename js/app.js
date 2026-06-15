"use strict";

const state = {
  density: 24,
  stroke: 1,
  motion: false,
  phase: 0,
  viewerPattern: null
};

const patterns = [
  { group: "set1", title: "Set 1 - Lineas verticales", kind: "verticals" },
  { group: "set1", title: "Set 1 - Lineas horizontales", kind: "horizontals" },
  { group: "set1", title: "Set 1 - Reticula", kind: "grid" },
  { group: "set1", title: "Set 1 - Reloj de arena vertical", kind: "hourglassV" },
  { group: "set1", title: "Set 1 - Diagonales", kind: "diagonals" },
  { group: "set1", title: "Set 1 - Curva de esquina", kind: "cornerCurve" },
  { group: "set1", title: "Set 1 - Rombo curvo", kind: "pillow" },
  { group: "set1", title: "Set 1 - Reloj de arena horizontal", kind: "hourglassH" },
  { group: "set2", title: "Set 2 - Estrella curva", kind: "starCurve" },
  { group: "set2", title: "Set 2 - Diamantes concentricos", kind: "diamonds" },
  { group: "set2", title: "Set 2 - Mariposa cruzada", kind: "butterflyCross" },
  { group: "set2", title: "Set 2 - Flor de cuatro hojas", kind: "fourPetals" },
  { group: "set2", title: "Set 2 - Catedral", kind: "cathedral" },
  { group: "set2", title: "Set 2 - Cuadros concentricos", kind: "squares" },
  { group: "set2", title: "Set 2 - Triangulos concentricos", kind: "triangles" },
  { group: "set2", title: "Set 2 - Circulos concentricos", kind: "circles" },
  { group: "personal", title: "Personal 1 - Espiral hipnotica", kind: "spiral" },
  { group: "personal", title: "Personal 2 - Pared de cafe", kind: "cafeWall" },
  { group: "personal", title: "Personal 3 - Zollner", kind: "zollner" },
  { group: "personal", title: "Personal 4 - Muller-Lyer", kind: "muller" },
  { group: "personal", title: "Personal 5 - Cuadricula centelleante", kind: "scintillating" },
  { group: "personal", title: "Personal 6 - Anillos moviles", kind: "rings" },
  { group: "personal", title: "Personal 7 - Cubo imposible", kind: "impossibleCube" },
  { group: "personal", title: "Personal 8 - Onda radial", kind: "radialWave" }
];

const canvases = new Map();

function setup() {
  patterns.forEach((pattern, index) => {
    const card = document.createElement("article");
    card.className = "illusion-card";

    const canvas = document.createElement("canvas");
    canvas.width = 560;
    canvas.height = 560;
    canvas.dataset.index = String(index);
    canvas.addEventListener("click", () => openViewer(pattern));

    const meta = document.createElement("div");
    meta.className = "card-meta";
    meta.innerHTML = `<strong>${pattern.title}</strong><span>${index + 1}/24</span>`;

    card.append(canvas, meta);
    document.getElementById(pattern.group).appendChild(card);
    canvases.set(canvas, pattern);
  });

  document.getElementById("density").addEventListener("input", (event) => {
    state.density = Number(event.target.value);
    drawAll();
  });

  document.getElementById("stroke").addEventListener("input", (event) => {
    state.stroke = Number(event.target.value);
    drawAll();
  });

  document.getElementById("toggleMotion").addEventListener("click", (event) => {
    state.motion = !state.motion;
    event.currentTarget.setAttribute("aria-pressed", String(state.motion));
  });

  document.getElementById("closeViewer").addEventListener("click", () => {
    document.getElementById("viewer").close();
  });

  drawAll();
  requestAnimationFrame(animate);
}

function animate() {
  if (state.motion) {
    state.phase += 0.018;
    drawAll();
  }
  requestAnimationFrame(animate);
}

function drawAll() {
  canvases.forEach((pattern, canvas) => render(canvas, pattern));
  if (state.viewerPattern) {
    render(document.getElementById("viewerCanvas"), state.viewerPattern, true);
  }
}

function openViewer(pattern) {
  state.viewerPattern = pattern;
  document.getElementById("viewerTitle").textContent = pattern.title;
  render(document.getElementById("viewerCanvas"), pattern, true);
  document.getElementById("viewer").showModal();
}

function render(canvas, pattern, large = false) {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const margin = large ? 64 : 46;
  clear(ctx, size);
  ctx.save();
  ctx.translate(margin, margin);
  const w = size - margin * 2;
  ctx.lineWidth = state.stroke * (large ? 1.25 : 1);
  ctx.strokeStyle = "#171717";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  drawFrame(ctx, w);
  drawings[pattern.kind](ctx, w, state.density);
  ctx.restore();
}

function clear(ctx, size) {
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
}

function drawFrame(ctx, w) {
  ctx.save();
  ctx.strokeStyle = "#d8dce5";
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, w, w);
  ctx.restore();
}

function line(ctx, a, b, c, d) {
  ctx.beginPath();
  ctx.moveTo(a, b);
  ctx.lineTo(c, d);
  ctx.stroke();
}

function poly(ctx, points, close = true) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  if (close) ctx.closePath();
  ctx.stroke();
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function pointOnEdge(edge, w, t) {
  const edges = {
    top: [lerp(0, w, t), 0],
    right: [w, lerp(0, w, t)],
    bottom: [lerp(w, 0, t), w],
    left: [0, lerp(w, 0, t)]
  };
  return edges[edge];
}

function connectEdges(ctx, w, from, to, n, reverse = false) {
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const p1 = pointOnEdge(from, w, t);
    const p2 = pointOnEdge(to, w, reverse ? 1 - t : t);
    line(ctx, p1[0], p1[1], p2[0], p2[1]);
  }
}

function fan(ctx, w, origin, edgeA, edgeB, n) {
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const p1 = pointOnEdge(edgeA, w, t);
    const p2 = pointOnEdge(edgeB, w, t);
    line(ctx, origin[0], origin[1], p1[0], p1[1]);
    line(ctx, origin[0], origin[1], p2[0], p2[1]);
  }
}

const drawings = {
  verticals(ctx, w, n) {
    for (let i = 0; i <= n; i += 1) line(ctx, (w / n) * i, 0, (w / n) * i, w);
  },
  horizontals(ctx, w, n) {
    for (let i = 0; i <= n; i += 1) line(ctx, 0, (w / n) * i, w, (w / n) * i);
  },
  grid(ctx, w, n) {
    drawings.verticals(ctx, w, n);
    drawings.horizontals(ctx, w, n);
  },
  hourglassV(ctx, w, n) {
    fan(ctx, w, [w / 2, w / 2], "top", "bottom", n + 8);
  },
  diagonals(ctx, w, n) {
    for (let i = -n; i <= n * 2; i += 1) {
      const x = (w / n) * i;
      line(ctx, x, w, x + w, 0);
    }
  },
  cornerCurve(ctx, w, n) {
    connectEdges(ctx, w, "top", "right", n + 8, true);
  },
  pillow(ctx, w, n) {
    connectEdges(ctx, w, "top", "right", n, true);
    connectEdges(ctx, w, "right", "bottom", n, true);
    connectEdges(ctx, w, "bottom", "left", n, true);
    connectEdges(ctx, w, "left", "top", n, true);
  },
  hourglassH(ctx, w, n) {
    fan(ctx, w, [w / 2, w / 2], "left", "right", n + 8);
  },
  starCurve(ctx, w, n) {
    connectEdges(ctx, w, "top", "right", n, true);
    connectEdges(ctx, w, "right", "bottom", n, true);
    connectEdges(ctx, w, "bottom", "left", n, true);
    connectEdges(ctx, w, "left", "top", n, true);
    connectEdges(ctx, w, "top", "bottom", n, true);
    connectEdges(ctx, w, "left", "right", n, true);
  },
  diamonds(ctx, w, n) {
    for (let i = 0; i < n; i += 1) {
      const r = w * (0.04 + (i / n) * 0.46);
      poly(ctx, [[w / 2, w / 2 - r], [w / 2 + r, w / 2], [w / 2, w / 2 + r], [w / 2 - r, w / 2]]);
    }
  },
  butterflyCross(ctx, w, n) {
    drawings.pillow(ctx, w, n);
    connectEdges(ctx, w, "top", "bottom", n, false);
    connectEdges(ctx, w, "left", "right", n, false);
  },
  fourPetals(ctx, w, n) {
    drawings.pillow(ctx, w, n);
    connectEdges(ctx, w, "top", "bottom", n, true);
    connectEdges(ctx, w, "left", "right", n, true);
  },
  cathedral(ctx, w, n) {
    connectEdges(ctx, w, "left", "top", n, true);
    connectEdges(ctx, w, "top", "right", n, true);
    connectEdges(ctx, w, "left", "bottom", n, true);
    connectEdges(ctx, w, "bottom", "right", n, true);
    connectEdges(ctx, w, "bottom", "top", Math.floor(n / 1.8), true);
  },
  squares(ctx, w, n) {
    for (let i = 0; i < n; i += 1) {
      const inset = (w * 0.48 * i) / n;
      ctx.strokeRect(inset, inset, w - inset * 2, w - inset * 2);
    }
  },
  triangles(ctx, w, n) {
    for (let i = 0; i < n; i += 1) {
      const t = i / n;
      const top = lerp(w * 0.5, w * 0.5, t);
      const yTop = lerp(w * 0.03, w * 0.48, t);
      const left = lerp(w * 0.02, w * 0.47, t);
      const right = lerp(w * 0.98, w * 0.53, t);
      const yBottom = lerp(w * 0.96, w * 0.54, t);
      poly(ctx, [[top, yTop], [right, yBottom], [left, yBottom]]);
    }
  },
  circles(ctx, w, n) {
    for (let i = 1; i <= n + 8; i += 1) {
      ctx.beginPath();
      ctx.arc(w / 2, w / 2, (w * 0.48 * i) / (n + 8), 0, Math.PI * 2);
      ctx.stroke();
    }
  },
  spiral(ctx, w, n) {
    ctx.save();
    ctx.translate(w / 2, w / 2);
    for (let arm = 0; arm < 2; arm += 1) {
      ctx.beginPath();
      for (let i = 0; i < n * 20; i += 1) {
        const t = i / (n * 20);
        const a = t * Math.PI * 9 + arm * Math.PI + state.phase;
        const r = t * w * 0.48;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  },
  cafeWall(ctx, w, n) {
    const rows = 12;
    const cols = 8;
    const h = w / rows;
    for (let y = 0; y < rows; y += 1) {
      const offset = y % 2 === 0 ? 0 : h * 0.45;
      for (let x = -1; x < cols + 1; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#1f2937" : "#f7f7f7";
        ctx.fillRect(x * h * 1.5 + offset, y * h, h * 1.45, h * 0.82);
      }
      ctx.fillStyle = "#6b7280";
      ctx.fillRect(0, y * h + h * 0.82, w, Math.max(2, h * 0.08));
    }
  },
  zollner(ctx, w, n) {
    const count = 9;
    for (let i = 0; i < count; i += 1) {
      const y = (w / (count + 1)) * (i + 1);
      line(ctx, w * 0.08, y, w * 0.92, y + (i % 2 ? -w * 0.08 : w * 0.08));
      for (let j = 0; j < 9; j += 1) {
        const x = w * 0.12 + j * w * 0.095;
        const angle = i % 2 ? -0.8 : 0.8;
        const len = w * 0.08;
        line(ctx, x, y - len * Math.sin(angle), x + len * Math.cos(angle), y + len * Math.sin(angle));
      }
    }
  },
  muller(ctx, w) {
    const rows = [w * 0.32, w * 0.5, w * 0.68];
    rows.forEach((y, i) => {
      const left = w * 0.18;
      const right = w * 0.82;
      const inward = i % 2 === 0;
      line(ctx, left, y, right, y);
      const d = inward ? 1 : -1;
      line(ctx, left, y, left + d * w * 0.09, y - w * 0.08);
      line(ctx, left, y, left + d * w * 0.09, y + w * 0.08);
      line(ctx, right, y, right - d * w * 0.09, y - w * 0.08);
      line(ctx, right, y, right - d * w * 0.09, y + w * 0.08);
    });
  },
  scintillating(ctx, w) {
    const step = w / 8;
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#3f4652";
    for (let i = 1; i < 8; i += 1) {
      line(ctx, step * i, step * 0.7, step * i, w - step * 0.7);
      line(ctx, step * 0.7, step * i, w - step * 0.7, step * i);
    }
    ctx.fillStyle = "#fff";
    for (let x = 1; x < 8; x += 1) {
      for (let y = 1; y < 8; y += 1) {
        ctx.beginPath();
        ctx.arc(step * x, step * y, step * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },
  rings(ctx, w, n) {
    ctx.save();
    ctx.translate(w / 2, w / 2);
    for (let r = 0.08; r < 0.48; r += 0.055) {
      for (let i = 0; i < 28; i += 1) {
        const a = (Math.PI * 2 * i) / 28 + state.phase * (r * 8);
        ctx.fillStyle = i % 2 ? "#111827" : "#f59e0b";
        ctx.beginPath();
        ctx.arc(Math.cos(a) * w * r, Math.sin(a) * w * r, w * 0.025, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  },
  impossibleCube(ctx, w) {
    const a = [[0.28, 0.22], [0.62, 0.14], [0.82, 0.38], [0.48, 0.46]];
    const b = a.map(([x, y]) => [x * w, (y + 0.34) * w]);
    const c = a.map(([x, y]) => [x * w, y * w]);
    ctx.lineWidth *= 2;
    poly(ctx, c);
    poly(ctx, b);
    for (let i = 0; i < 4; i += 1) line(ctx, c[i][0], c[i][1], b[i][0], b[i][1]);
    ctx.strokeStyle = "#0e7490";
    line(ctx, b[0][0], b[0][1], c[2][0], c[2][1]);
    ctx.strokeStyle = "#b42318";
    line(ctx, c[0][0], c[0][1], b[2][0], b[2][1]);
  },
  radialWave(ctx, w, n) {
    ctx.save();
    ctx.translate(w / 2, w / 2);
    for (let i = 0; i < n * 3; i += 1) {
      const a = (Math.PI * 2 * i) / (n * 3);
      const wave = Math.sin(i * 0.7 + state.phase * 4) * w * 0.055;
      line(ctx, Math.cos(a) * w * 0.08, Math.sin(a) * w * 0.08, Math.cos(a) * (w * 0.45 + wave), Math.sin(a) * (w * 0.45 + wave));
    }
    ctx.restore();
  }
};

setup();
