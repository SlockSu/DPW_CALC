const myCanvas = document.getElementById('myCanvas');

const ctx = myCanvas.getContext('2d');

// ---- Core geometry ----
// Returns { dies:[{x,y,w,h,full}], good, partial, pitchX, pitchY, bounds }
function layout(dieW, dieH, scribe, edge, allowPartial, optimize) {
  const dieW = parseFloat($("dieW").value);
  const dieH = parseFloat($("dieH").value);
  const scribe = parseFloat($("scribe").value) || 0;
  const edge = parseFloat($("edge").value) || 0;
  const allowPartial = $("allowPartial").checked;
  const optimize = $("optimize").checked;

  if (!(dieW > 0) || !(dieH > 0)) return null;

  const pitchX = dieW + scribe;
  const pitchY = dieH + scribe;

  let region; // function(testFn) — geometry container
  let bounds; // {x0,y0,x1,y1} drawing extent in mm (full wafer/panel)

  if (mode === "wafer") {
    const D = parseFloat($("diameter").value);
    if (!(D > 0)) return null;
    const R = D / 2;
    const usableR = R - edge;
    bounds = { x0:-R, y0:-R, x1:R, y1:R, R, usableR, edge };
    region = { type:"circle", usableR };
  } else {
    const W = parseFloat($("panelW").value);
    const H = parseFloat($("panelH").value);
    if (!(W > 0) || !(H > 0)) return null;
    bounds = { x0:0, y0:0, x1:W, y1:H, W, H, edge };
    region = { type:"rect", x0:edge, y0:edge, x1:W-edge, y1:H-edge };
  }

  // A die occupies the die area; scribe is "between" dies. We place die cells on a
  // grid of pitch, and test the die (without scribe) against the usable region.
  function dieInside(dx, dy) { // die rect [dx,dx+dieW]x[dy,dy+dieH]
    if (region.type === "circle") {
      const r = region.usableR;
      if (r <= 0) return false;
      // all 4 corners within radius
      const corners = [[dx,dy],[dx+dieW,dy],[dx,dy+dieH],[dx+dieW,dy+dieH]];
      return corners.every(([cx,cy]) => cx*cx + cy*cy <= r*r);
    } else {
      return dx >= region.x0 && dy >= region.y0 &&
             dx+dieW <= region.x1 && dy+dieH <= region.y1;
    }
  }
  function dieOverlaps(dx, dy) { // any part inside usable region
    if (region.type === "circle") {
      const r = region.usableR;
      if (r <= 0) return false;
      // closest point of rect to origin
      const cx = Math.max(dx, Math.min(0, dx+dieW));
      const cy = Math.max(dy, Math.min(0, dy+dieH));
      return cx*cx + cy*cy < r*r;
    } else {
      return dx < region.x1 && dx+dieW > region.x0 &&
             dy < region.y1 && dy+dieH > region.y0;
    }
  }

  // grid extent
  const span = mode === "wafer" ? bounds.R*2 : Math.max(bounds.W, bounds.H);
  const nx = Math.ceil(span / pitchX) + 4;
  const ny = Math.ceil(span / pitchY) + 4;

  function build(offX, offY) {
    const dies = [];
    let good = 0, partial = 0;
    for (let i = -nx; i <= nx; i++) {
      for (let j = -ny; j <= ny; j++) {
        const dx = offX + i * pitchX;
        const dy = offY + j * pitchY;
        const full = dieInside(dx, dy);
        if (full) { dies.push({x:dx,y:dy,w:dieW,h:dieH,full:true}); good++; }
        else if (allowPartial && dieOverlaps(dx, dy)) {
          dies.push({x:dx,y:dy,w:dieW,h:dieH,full:false}); partial++;
        }
      }
    }
    return { dies, good, partial };
  }

  // Base offset so a cell edge sits near center / region origin
  let baseX, baseY;
  if (mode === "wafer") { baseX = -dieW/2; baseY = -dieH/2; }
  else {
    // Center the die grid within the usable panel area
    const usableW = region.x1 - region.x0;
    const usableH = region.y1 - region.y0;
    const nCols = Math.max(0, Math.floor((usableW + scribe) / pitchX));
    const nRows = Math.max(0, Math.floor((usableH + scribe) / pitchY));
    const occW = nCols > 0 ? nCols * pitchX - scribe : 0;
    const occH = nRows > 0 ? nRows * pitchY - scribe : 0;
    baseX = region.x0 + (usableW - occW) / 2;
    baseY = region.y0 + (usableH - occH) / 2;
  }

  let best = null;
  if (optimize) {
    const steps = 6;
    for (let a = 0; a < steps; a++) {
      for (let b = 0; b < steps; b++) {
        const ox = baseX + (a/steps) * pitchX;
        const oy = baseY + (b/steps) * pitchY;
        const r = build(ox, oy);
        if (!best || r.good > best.good) best = r;
      }
    }
  } else {
    best = build(baseX, baseY);
  }

  return { ...best, pitchX, pitchY, bounds, dieW, dieH };
}
