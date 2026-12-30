// Zeichnet die Karte aus karte.js selbst, damit sie ohne Netz läuft. Liegt unter der Internetkarte und scheint durch, wo diese fehlt.
'use strict';
// linien und punkte: Strecke und Zeichen, die später darüberliegen. Namen und Schilder rücken davon ab.
const OffKarte = (daten, linien = [], punkte = []) => {
  const rad = Math.PI / 180, welt = (la, lo) => [(lo + 180) / 360 * 256, (1 - Math.log(Math.tan(la * rad) + 1 / Math.cos(la * rad)) / Math.PI) / 2 * 256];
  function lies(s) {                              // Polyline → Weltkoordinaten bei Zoom 0, dazu der Umfang
    const xy = []; let i = 0, la = 0, lo = 0; const zahl = () => { let r = 0, b, n = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << n; n += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    while (i < s.length) { la += zahl(); lo += zahl(); const [x, y] = welt(la / 1e5, lo / 1e5); xy.push(x, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return {xy: Float64Array.from(xy), x0, y0, x1, y1};
  }
  const streifen = daten.k.map(lies), wege = daten.w.map(([k, name, ref, s]) => ({k, name, ref, ...lies(s)})), orte = daten.o.map(([art, name, la, lo]) => { const [x, y] = welt(la, lo); return {art, name, x, y}; });
  const spur = linien.map(l => l.map(p => welt(p[0], p[1]))), marken = punkte.map(p => welt(p[0], p[1]));
  const flaechen = daten.f.map(([art, ...r]) => { const teile = r.map(lies); return {art, teile, x0: Math.min(...teile.map(t => t.x0)), y0: Math.min(...teile.map(t => t.y0)), x1: Math.max(...teile.map(t => t.x1)), y1: Math.max(...teile.map(t => t.y1))}; });
  const meter = 256 / (40075016.7 * Math.cos((360 / Math.PI * Math.atan(Math.exp(Math.PI * (1 - 2 * streifen[0].y0 / 256))) - 90) * rad));      // Weltpixel je Meter
  const FARBE = {ort: '#e4dfd8', wald: '#c3dcae', wasser: '#a6cde2', haus: '#cbbfb2'};
  // je Straßenart: ab welchem Zoom, Rand, Füllung, Breite bei Zoom 10, 13, 16 und 18
  const ART = {1: [7, '#b5506a', '#e892a2', [2.5, 5, 14, 22]], 2: [8, '#a87420', '#fbc97f', [2, 4.5, 13, 20]], 3: [9, '#8d8a2c', '#f5f29a', [1.6, 4, 12, 18]], 4: [10, '#8b8b8b', '#fff', [1.2, 3.2, 11, 16]], 5: [12, '#a9a9a9', '#fff', [.6, 1.6, 8, 14]], 6: [14, '#bdbdbd', '#fff', [.4, .8, 4.5, 8]]};
  const breite = ([a, b, c, d], z) => z <= 10 ? a : z <= 13 ? a + (b - a) * (z - 10) / 3 : z <= 16 ? b + (c - b) * (z - 13) / 3 : c + (d - c) * Math.min(2, z - 16) / 2;
  const ORT = {city: [6, 19], town: [8, 17], village: [11, 14.5], hamlet: [13, 12.5]}, SCHRIFT = '"Segoe UI",Roboto,system-ui,sans-serif';
  const stift = document.createElement('canvas').getContext('2d'), schilder = new Map();
  // Beschriftung für eine ganze Zoomstufe, damit sie an Kachelgrenzen zusammenpasst. Wichtiges zuerst, nichts überlappt.
  function schilderFuer(z) {
    if (schilder.has(z)) return schilder.get(z);
    const f = 2 ** z, aus = [], feld = new Map(), nah = new Map();
    const passt = (x, y, b, h) => {
      const c = []; for (let i = Math.floor((x - b / 2) / 64); i <= Math.floor((x + b / 2) / 64); i++) for (let j = Math.floor((y - h / 2) / 64); j <= Math.floor((y + h / 2) / 64); j++) c.push(i + ',' + j);
      if (c.some(k => (feld.get(k) || []).some(q => Math.abs(q[0] - x) < (q[2] + b) / 2 && Math.abs(q[1] - y) < (q[3] + h) / 2))) return false;
      for (const k of c) (feld.get(k) || feld.set(k, []).get(k)).push([x, y, b, h]); return true;
    };
    const belegt = new Set(), nr = (i, j) => i * 4194304 + j;      // Felder von 8 Pixeln, über denen die Strecke oder ein Zeichen liegt
    for (const l of spur) for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * f / 6)); for (let k = 0; k <= n; k++) belegt.add(nr(Math.floor((ax + (bx - ax) * k / n) * f / 8), Math.floor((ay + (by - ay) * k / n) * f / 8))); }
    for (const [x, y] of marken) for (let i = -8; i <= 8; i += 8) for (let j = -8; j <= 8; j += 8) belegt.add(nr(Math.floor((x * f + i) / 8), Math.floor((y * f + j) / 8)));
    const frei = (x, y, b, h) => { for (let i = Math.floor((x - b / 2 - 4) / 8); i <= Math.floor((x + b / 2 + 4) / 8); i++) for (let j = Math.floor((y - h / 2 - 4) / 8); j <= Math.floor((y + h / 2 + 4) / 8); j++) if (belegt.has(nr(i, j))) return false; return true; };
    // Straßen je Feld, damit eine Nummer beim Ausweichen nicht auf einer anderen Straße landet
    const strasse = new Map(); if (z >= 12) for (const w of wege) if (w.k <= 5) for (let i = 2; i < w.xy.length; i += 2) { const ax = w.xy[i - 2] * f, ay = w.xy[i - 1] * f, bx = w.xy[i] * f, by = w.xy[i + 1] * f, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 12)); for (let k = 0; k <= n; k++) { const c = nr(Math.floor((ax + (bx - ax) * k / n) / 16), Math.floor((ay + (by - ay) * k / n) / 16)), da = strasse.get(c); strasse.set(c, da === undefined || da === w.ref ? w.ref : '*'); } }
    const eigene = (x, y, b, h, ref) => { for (let i = Math.floor((x - b / 2) / 16); i <= Math.floor((x + b / 2) / 16); i++) for (let j = Math.floor((y - h / 2) / 16); j <= Math.floor((y + h / 2) / 16); j++) { const da = strasse.get(nr(i, j)); if (da !== undefined && da !== ref) return false; } return true; };
    // sucht den nächsten freien Platz bis `weg` Pixel daneben; Ortsnamen stehen notfalls doch auf der Strecke
    const dazu = (s, b, h, weg = 0, notfalls) => {
      for (let d = 0; d <= weg; d += 10) for (const [i, j] of d ? [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]] : [[0, 0]]) {
        const x = s.x + i * (d + b / 2), y = s.y + j * (d + 6); if (frei(x, y, b, h) && (s.t !== 'nr' || !d || eigene(x, y, b, h, s.text)) && passt(x, y, b + 6, h + 4)) return aus.push({...s, x, y, b, h});
      }
      if (notfalls && passt(s.x, s.y, b + 6, h + 4)) aus.push({...s, b, h});
    };
    const mass = (text, schrift) => { stift.font = schrift; return stift.measureText(text).width; };
    for (const art of ['city', 'town', 'village', 'hamlet']) {
      const [ab, pt] = ORT[art]; if (z < ab) continue; const schrift = `${art === 'hamlet' ? 500 : 700} ${z > 13 ? pt + 2 : pt}px ${SCHRIFT}`;
      for (const o of orte) if (o.art === art && o.name) dazu({t: 'ort', text: o.name, schrift, x: o.x * f, y: o.y * f}, mass(o.name, schrift), pt + 2, 40, art !== 'hamlet');
    }
    for (const o of orte) {
      const ab = {pass: 11, fuel: 12, view: 13, peak: 14, park: 15, wc: 15}[o.art]; if (!ab || z < ab) continue;
      const text = o.name && z >= (o.art === 'pass' ? 11 : o.art === 'fuel' ? 15 : 14) ? o.name : '', schrift = `600 12px ${SCHRIFT}`; dazu({t: 'poi', art: o.art, text, schrift, x: o.x * f, y: o.y * f}, Math.max(20, text ? mass(text, schrift) : 0), text ? 36 : 20, o.art === 'pass' ? 20 : 10, true);
    }
    const weit = (text, x, y, d) => { const l = nah.get(text) || nah.set(text, []).get(text); if (l.some(q => Math.hypot(q[0] - x, q[1] - y) < d)) return false; l.push([x, y]); return true; };
    for (const k of [1, 2, 3, 4]) if (z >= ART[k][0] + (k > 1 ? 2 : 1)) for (const w of wege) {      // Straßennummern
      if (w.k !== k || !w.ref) continue; const i = (w.xy.length >> 2) * 2, x = w.xy[i] * f, y = w.xy[i + 1] * f, schrift = `700 11.5px ${SCHRIFT}`;
      const nahe = nah.get(w.ref) || []; if (!nahe.some(q => Math.hypot(q[0] - x, q[1] - y) < 230) && dazu({t: 'nr', k, text: w.ref, schrift, x, y}, mass(w.ref, schrift) + 8, 15, 10)) nah.set(w.ref, [...nahe, [x, y]]);
    }
    if (z >= 15) for (const w of wege) {         // Straßennamen auf dem längsten geraden Stück
      if (!w.name || (w.k > 5 && w.k !== 8 && w.k !== 11)) continue; let l = 0, bei = 0; for (let i = 0; i < w.xy.length - 2; i += 2) { const d = Math.hypot(w.xy[i + 2] - w.xy[i], w.xy[i + 3] - w.xy[i + 1]); if (d > l) { l = d; bei = i; } }
      const schrift = `${w.k === 11 ? 'italic ' : ''}500 12px ${SCHRIFT}`, b = mass(w.name, schrift); if (b > l * f * 1.5 + 14) continue;
      const x = (w.xy[bei] + w.xy[bei + 2]) / 2 * f, y = (w.xy[bei + 1] + w.xy[bei + 3]) / 2 * f; let a = Math.atan2(w.xy[bei + 3] - w.xy[bei + 1], w.xy[bei + 2] - w.xy[bei]); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
      if (weit(w.name, x, y, 320)) dazu({t: 'name', k: w.k, text: w.name, schrift, x, y, a}, Math.abs(Math.cos(a)) * b + 12, Math.abs(Math.sin(a)) * b + 12);
    }
    schilder.set(z, aus); return aus;
  }
  function male(c, z, tx, ty) {
    const f = 2 ** z, ox = tx * 256, oy = ty * 256, rand = 30 / f, X0 = ox / f - rand, Y0 = oy / f - rand, X1 = (ox + 256) / f + rand, Y1 = (oy + 256) / f + rand;
    const drin = q => q.x1 > X0 && q.x0 < X1 && q.y1 > Y0 && q.y0 < Y1, pfad = q => { for (let i = 0; i < q.xy.length; i += 2) { const x = q.xy[i] * f - ox, y = q.xy[i + 1] * f - oy; i ? c.lineTo(x, y) : c.moveTo(x, y); } };
    const strich = (l, farbe, b, muster) => { if (!l.length) return; c.beginPath(); l.forEach(pfad); c.strokeStyle = farbe; c.lineWidth = b; c.setLineDash(muster || []); c.stroke(); };
    c.lineJoin = c.lineCap = 'round';
    strich(streifen, '#f6f3ec', 2 * daten.r * meter * f);                    // nur dieser Streifen ist vollständig erfasst
    c.globalCompositeOperation = 'source-atop';
    for (const art of ['ort', 'wald', 'wasser', 'haus']) {
      if (art === 'haus' && z < 15) continue; c.beginPath(); c.fillStyle = FARBE[art]; let was = false;
      for (const q of flaechen) if (q.art === art && drin(q) && (q.x1 - q.x0) * f > 1.5) { was = true; for (const t of q.teile) { pfad(t); c.closePath(); } if (art !== 'haus') { c.fill('evenodd'); c.beginPath(); } }
      if (was && art === 'haus') c.fill();
    }
    const da = wege.filter(drin), von = k => da.filter(w => w.k === k); c.lineCap = 'round';
    if (z >= 14) strich(von(12), '#a6cde2', 1.3); if (z >= 10) strich(von(11), '#8fc0db', z < 13 ? 1.5 : z < 16 ? 3 : 6);
    c.lineCap = 'butt'; if (z >= 14) { strich(von(7), '#a5835a', z < 16 ? 1.1 : 2, z < 16 ? [5, 3] : [8, 4]); } if (z >= 15) strich(von(8), '#c0604a', z < 17 ? 1.4 : 2, [3, 3]);
    if (z >= 10) { strich(von(10), '#777', z < 13 ? 1.2 : 3); if (z >= 13) strich(von(10), '#fff', 1.6, [7, 7]); }
    c.globalCompositeOperation = 'source-over';                              // Flüsse und Bahn enden am Rand des Streifens, Straßen dürfen hinausführen
    c.lineCap = 'round'; const arten = [6, 5, 4, 3, 2, 1].filter(k => z >= ART[k][0]);
    for (const k of arten) strich(von(k), ART[k][1], breite(ART[k][3], z) + (z < 12 ? .8 : 1.8)); for (const k of arten) strich(von(k), ART[k][2], breite(ART[k][3], z));
    c.setLineDash([]); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const text = (s, x, y, farbe) => { c.lineWidth = 3.5; c.strokeStyle = '#ffffffe6'; c.strokeText(s, x, y); c.fillStyle = farbe; c.fillText(s, x, y); };
    for (const s of schilderFuer(z)) {
      const x = s.x - ox, y = s.y - oy; if (x + s.b < -20 || x - s.b > 276 || y + s.h < -20 || y - s.h > 276) continue; c.font = s.schrift;
      if (s.t === 'ort') text(s.text, x, y, '#14211d');
      else if (s.t === 'name') { c.save(); c.translate(x, y); c.rotate(s.a); text(s.text, 0, 0, s.k === 11 ? '#2b6f95' : '#444'); c.restore(); }
      else if (s.t === 'nr') { c.fillStyle = s.k === 1 ? '#1f4fa3' : s.k === 2 ? '#ffd84a' : '#fff'; c.strokeStyle = s.k === 1 ? '#fff' : '#333'; c.lineWidth = 1; c.beginPath(); c.rect(x - s.b / 2, y - 7.5, s.b, 15); c.fill(); c.stroke(); c.fillStyle = s.k === 1 ? '#fff' : '#14211d'; c.fillText(s.text, x, y + .5); }
      else {
        const oben = s.text ? y - 8 : y;
        if (s.art === 'peak') { c.fillStyle = '#8a5a2b'; c.beginPath(); c.moveTo(x, oben - 6); c.lineTo(x + 6, oben + 5); c.lineTo(x - 6, oben + 5); c.fill(); }
        else {
          c.fillStyle = {park: '#1f4fa3', fuel: '#7a3b9a', wc: '#1f4fa3', view: '#1d5b48', pass: '#8a5a2b'}[s.art]; c.beginPath(); c.rect(x - 9, oben - 8, 18, 16); c.fill(); c.strokeStyle = c.fillStyle; c.fillStyle = '#fff'; c.font = `700 ${s.art === 'wc' ? 9 : 12}px ${SCHRIFT}`;
          if (s.art === 'fuel') { c.fillRect(x - 5, oben - 5, 6, 10); c.fillStyle = '#7a3b9a'; c.fillRect(x - 3.8, oben - 3.6, 3.6, 3); c.strokeStyle = '#fff'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x + 1, oben); c.lineTo(x + 3, oben); c.lineTo(x + 3, oben + 4); c.lineTo(x + 5.4, oben + 4); c.lineTo(x + 5.4, oben - 2); c.lineTo(x + 3, oben - 5); c.stroke(); }
          else c.fillText({park: 'P', wc: 'WC', view: '✶', pass: ')('}[s.art], x, oben + .5);
        }
        if (s.text) { c.font = s.schrift; text(s.text, x, y + 9, {peak: '#6b431c', pass: '#6b431c', fuel: '#5d2a78', view: '#1d5b48'}[s.art]); }
      }
    }
  }
  return new (L.GridLayer.extend({createTile({x, y, z}) {
    const k = document.createElement('canvas'), d = Math.min(3, window.devicePixelRatio || 1); k.width = k.height = 256 * d; const c = k.getContext('2d'); c.scale(d, d); male(c, z, x, y); return k;
  }}))({maxZoom: 19, zIndex: 1, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
};
