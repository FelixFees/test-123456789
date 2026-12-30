// Roadbook fürs Handy: Standort auf der Strecke finden, nächstes Zeichen zeigen und ansagen. Braucht unterwegs kein Internet.
'use strict';
(() => {
  const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // ---- Sprachen. Schlüssel ist der deutsche Text; fertige Roadbook-Texte je Sprache stehen in daten.js.
  const LOCALE = {de: 'de-DE', en: 'en-GB', fr: 'fr-FR'}, NAME = {de: 'Deutsch', en: 'English', fr: 'Français'};
  const W = {
    'Wird für unterwegs gespeichert …': ['Saving for offline use …', 'Enregistrement pour la route …'], 'Vor der Fahrt': ['Before you set off', 'Avant le départ'],
    'Diese Seite einmal öffnen, solange ihr Internet habt, am besten am Vorabend. Unterwegs dieselbe Seite im selben Browser öffnen.': ['Open this page once while you are online, ideally the evening before. On the road, open the same page in the same browser.', 'Ouvrez cette page une fois tant que vous avez Internet, de préférence la veille. En route, ouvrez la même page dans le même navigateur.'],
    'Standort erlauben und Lautstärke aufdrehen.': ['Allow location access and turn up the volume.', 'Autorisez la localisation et montez le volume.'],
    'Der Bildschirm muss an bleiben, sonst stoppen Ansage und Standort. Ladekabel mitnehmen.': ['The screen must stay on, otherwise announcements and location stop. Bring a charging cable.', 'L’écran doit rester allumé, sinon les annonces et la localisation s’arrêtent. Prévoyez un câble de charge.'],
    'Das Handy bedient der Beifahrer. Es gelten Verkehrsregeln, Schilder und das gedruckte Roadbook.': ['The co-driver operates the phone. Traffic rules, road signs and the printed road book take precedence.', 'C’est le copilote qui utilise le téléphone. Le code de la route, les panneaux et le roadbook imprimé font foi.'],
    'Hinführen': ['Guide me there', 'M’y guider'], 'Zu mir': ['Centre on me', 'Ma position'], 'Ton an': ['Sound on', 'Son activé'], 'Ton aus': ['Sound off', 'Son coupé'], 'Liste': ['List', 'Liste'], 'Ende': ['End', 'Fin'], 'Weiter': ['Continue', 'Continuer'], 'Schließen': ['Close', 'Fermer'],
    'GPS noch zu ungenau. Freie Sicht zum Himmel hilft. Bleibt das so: in den Handy-Einstellungen für den Browser den genauen Standort einschalten.': ['GPS is still too inaccurate. A clear view of the sky helps. If this persists, turn on precise location for the browser in your phone settings.', 'GPS encore trop imprécis. Une vue dégagée du ciel aide. Si cela persiste, activez la position exacte pour le navigateur dans les réglages du téléphone.'],
    'Los geht’s': ['Let’s go', 'C’est parti'], 'Roadbook lesen': ['Read road book', 'Lire le roadbook'], 'Probefahrt': ['Test drive', 'Essai'], 'Abfahrt {0}': ['Departure {0}', 'Départ {0}'], 'Notfall': ['Emergency', 'Urgence'], '{0} Uhr': ['{0}', '{0}'],
    'Geschafft': ['Done', 'Terminé'], 'Ihr habt das Ende der Strecke erreicht.': ['You have reached the end of the route.', 'Vous êtes arrivés au bout du parcours.'], 'Jetzt': ['Now', 'Maintenant'], 'Jetzt {0}': ['Now {0}', 'Maintenant, {0}'], 'Danach nach {0}: {1}': ['Then after {0}: {1}', 'Puis après {0} : {1}'], 'von {0} km': ['of {0} km', 'sur {0} km'], 'So geht es weiter': ['What comes next', 'La suite'],
    'Noch {0} bis zur Strecke.': ['{0} to the route.', 'Encore {0} jusqu’au parcours.'], 'Neben der Strecke: {0} entfernt.': ['Off route: {0} away.', 'Hors parcours : à {0}.'], 'Ihr seid neben der Strecke. Bitte zurück zur Route.': ['You are off the route. Please return to it.', 'Vous n’êtes plus sur le parcours. Veuillez y revenir.'], 'Ihr seid wieder auf der Strecke.': ['You are back on the route.', 'Vous êtes de nouveau sur le parcours.'],
    'Ziel erreicht.': ['You have arrived.', 'Vous êtes arrivés.'], ', danach gleich {0}': [', then immediately {0}', ', puis aussitôt {0}'], 'In {0}: {1}': ['In {0}: {1}', 'Dans {0} : {1}'], '{0} auf der Strecke bleiben.': ['Stay on the route for {0}.', 'Restez sur le parcours pendant {0}.'],
    'Probefahrt.': ['Test drive.', 'Essai.'], 'Probefahrt: vierfaches Tempo, ohne echten Standort.': ['Test drive: four times the speed, no real location.', 'Essai : vitesse quadruplée, sans position réelle.'], 'Los geht’s. Gute Fahrt.': ['Off we go. Have a good drive.', 'C’est parti. Bonne route.'], 'Ansage an.': ['Announcements on.', 'Annonces activées.'], 'Fahrt beenden?': ['End the drive?', 'Terminer le trajet ?'],
    'Der Standort geht nur über die Internetadresse (https). Blättern in der Liste funktioniert.': ['Location only works via the web address (https). Browsing the list works.', 'La localisation ne fonctionne que par l’adresse Internet (https). La liste reste consultable.'], 'Suche Standort …': ['Finding location …', 'Recherche de la position …'],
    'Standort ist nicht erlaubt. Bitte in den Einstellungen des Browsers freigeben. Blättern in der Liste geht trotzdem.': ['Location access is blocked. Please allow it in your browser settings. You can still browse the list.', 'La localisation est bloquée. Autorisez-la dans les réglages du navigateur. La liste reste consultable.'], 'Kein GPS-Empfang. Die Ansage läuft weiter, sobald der Standort da ist.': ['No GPS signal. Announcements resume once a location is found.', 'Pas de signal GPS. Les annonces reprennent dès que la position est trouvée.'],
    'Hier nur als Vorschau. Standort und Offline-Betrieb gehen, sobald die Seite im Internet liegt.': ['Preview only. Location and offline use work once the page is on the internet.', 'Aperçu seulement. La localisation et le mode hors ligne fonctionnent une fois la page en ligne.'], 'Bereit für unterwegs, auch ohne Internet. Die Karte entlang der Strecke ist gespeichert.': ['Ready for the road, even offline. The map along the route is saved.', 'Prêt pour la route, même hors ligne. La carte le long de l’itinéraire est enregistrée.'], 'Bereit für unterwegs, auch ohne Internet. Nur der Kartenhintergrund braucht Netz.': ['Ready for the road, even offline. Only the map background needs a connection.', 'Prêt pour la route, même sans Internet. Seul le fond de carte a besoin du réseau.'],
    'Kein Internet, aber gespeichert: Es kann losgehen.': ['No internet, but saved: you are good to go.', 'Pas d’Internet, mais tout est enregistré : vous pouvez partir.'], 'Konnte nicht gespeichert werden. Bitte mit Internet neu laden, nicht im privaten Modus.': ['Could not be saved. Please reload while online, not in private mode.', 'Enregistrement impossible. Rechargez avec Internet, pas en navigation privée.'], '© OpenStreetMap-Mitwirkende': ['© OpenStreetMap contributors', '© contributeurs OpenStreetMap'],
  };
  const SPRACHEN = [DATEN.sprache || 'de', ...Object.keys(DATEN.weitere || {})]; let sp = SPRACHEN[0], D = DATEN;
  const t = (de, ...a) => (sp === 'de' ? de : W[de]?.[sp === 'en' ? 0 : 1] ?? de).replace(/\{(\d)\}/g, (_, i) => a[i] ?? '');
  function inhalt(l) {                            // Strecke und Zeichen sind für alle Sprachen gleich, nur die Texte wechseln
    const u = DATEN.weitere?.[l]; if (!u) return DATEN;
    return {...DATEN, ...u, tage: DATEN.tage.map((g, i) => ({...g, ...u.tage[i], etappen: g.etappen.map((x, j) => ({...x, ...u.tage[i].etappen[j]})), punkte: g.punkte.map((p, j) => ({...p, ...u.tage[i].punkte[j]}))}))};
  }
  const rad = d => d * Math.PI / 180, zahl = (n, s) => n.toLocaleString(LOCALE[sp], {minimumFractionDigits: s, maximumFractionDigits: s});
  const dist = (a, b) => { const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2; return 12742000 * Math.asin(Math.min(1, Math.sqrt(h))); };
  const peilung = (a, b) => { const d = rad(b[1] - a[1]); return (Math.atan2(Math.sin(d) * Math.cos(rad(b[0])), Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(d)) * 180 / Math.PI + 360) % 360; };
  const weite = m => m >= 995 ? zahl(m / 1000, 1) + ' km' : Math.max(0, m < 100 ? Math.round(m / 10) * 10 : Math.round(m / 50) * 50) + ' m';
  const EINHEIT = {de: ['Kilometer', 'Kilometern', 'Metern'], en: ['kilometre', 'kilometres', 'metres'], fr: ['kilomètre', 'kilomètres', 'mètres']};
  const weiteWort = m => m >= 995 ? zahl(m / 1000, m < 9950 ? 1 : 0).replace(/[.,]0$/, '') + ' ' + EINHEIT[sp][m < 1050 ? 0 : 1] : Math.max(50, Math.round(m / 50) * 50) + ' ' + EINHEIT[sp][2];

  // ---- Strecke eines Tages als eine Punktfolge mit Strecken-Metern
  let F = null;                                  // laufende Fahrt
  function strecke(tag) {
    const P = [], M = [], E = [];
    tag.etappen.forEach((et, k) => {
      const s = [0]; for (let i = 1; i < et.linie.length; i++) s.push(s[i - 1] + dist(et.linie[i - 1], et.linie[i]));
      const f = s.at(-1) ? et.m / s.at(-1) : 1; et.linie.forEach((p, i) => { P.push(p); M.push(et.m0 + s[i] * f); E.push(k); });
    });
    return {P, M, E, ende: M.at(-1)};
  }
  function ortBei(S, m) { let i = 1; while (i < S.M.length - 1 && S.M[i] < m) i++; const t = Math.max(0, Math.min(1, (m - S.M[i - 1]) / ((S.M[i] - S.M[i - 1]) || 1))), a = S.P[i - 1], b = S.P[i]; return {ll: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], kurs: peilung(a, b)}; }
  const winkel = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  function kursBei(S, m) { const a = ortBei(S, m - 6).ll, b = ortBei(S, m + 6).ll; return dist(a, b) < 4 ? ortBei(S, m).kurs : peilung(a, b); }      // über 12 m, damit kleine Knicke nicht zucken
  // Nächste Stelle auf der Strecke. Weite Sprünge und Gegenrichtung kosten, damit Hin- und Rückweg nicht verwechselt werden.
  function suche(S, ll, s, kurs, sperre, weit = Infinity) {   // weit: so viele Meter sind seit dem letzten Standort möglich; sperre: noch nicht erreichtes Ziel; dahinter geht es oft auf derselben Straße zurück
    let best = null; const kx = 111320 * Math.cos(rad(ll[0])), ky = 111320;
    for (let i = 1; i < S.P.length; i++) {
      if (S.E[i] !== S.E[i - 1]) continue;
      const a = S.P[i - 1], b = S.P[i], ax = (a[1] - ll[1]) * kx, ay = (a[0] - ll[0]) * ky, dx = (b[1] - a[1]) * kx, dy = (b[0] - a[0]) * ky, q = dx * dx + dy * dy;
      const t = q ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / q)) : 0, d = Math.hypot(ax + t * dx, ay + t * dy); if (best && d > best.wert) continue;
      const m = S.M[i - 1] + (S.M[i] - S.M[i - 1]) * t, sprung = s == null ? 0 : m - s;
      let wert = d + (s == null ? m * .0005 : sprung >= 0 ? sprung * .02 : -sprung * .06);
      if (Math.abs(sprung) > weit) wert += 30;    // kreuzt sich die Strecke selbst, bleibt der Pfeil auf seinem Stück
      if (sperre != null && m > sperre + 1) wert += 150;
      if (kurs != null && q > 4) { const w = winkel(Math.atan2(dx, dy) * 180 / Math.PI, kurs); if (w > 110) wert += 80; }
      if (!best || wert < best.wert) best = {wert, d, m};
    }
    return best;
  }

  // ---- Ansage
  let ton = true, stimme = null;
  const stimmeSuchen = () => { const l = window.speechSynthesis?.getVoices().filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(sp)) || []; stimme = l.find(v => v.localService) || l[0] || null; };
  if (window.speechSynthesis) { stimmeSuchen(); speechSynthesis.onvoiceschanged = stimmeSuchen; }
  const ART = {B: 'Bundesstraße', L: 'Landesstraße', K: 'Kreisstraße'};
  const sprechbar = t => (sp !== 'de' ? t : t.replace(/\b([BLK]) (\d+)/g, (_, a, n) => `${ART[a]} ${n.length === 4 ? n.slice(0, 2) + ' ' + n.slice(2) : n}`)).replace(/ ?\(([^)]*)\)/g, ', $1').replace(/ [–-] /g, ', ');
  const PROTOKOLL = window.ANSAGEN = [];         // letzte Ansagen, auch zum Prüfen
  function sprich(text, sofort) {
    text = sprechbar(text); PROTOKOLL.push(text); if (PROTOKOLL.length > 200) PROTOKOLL.shift();
    if (!ton || !window.speechSynthesis) return;
    if (sofort) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = LOCALE[sp]; if (stimme) u.voice = stimme; speechSynthesis.speak(u);
  }

  // ---- Anzeige
  let karte, ich, folgen = true, finger = false, wache = null;
  const klein = t => t ? t[0].toLowerCase() + t.slice(1) : t, satz = p => p.art === 'ziel' ? p.text.replace(/^(Ziel|Destination|Arrivée) ?: /, '$1, ') : p.text;
  function maleKarte(tag, S) {
    if (!karte) {
      karte = L.map('karte', {zoomControl: false}); karte.attributionControl.setPrefix('');
      if (KARTE) OffKarte(KARTE, D.tage.flatMap(g => g.etappen.map(e => e.linie)), D.tage.flatMap(g => { const s = strecke(g); return g.punkte.filter(p => p.art !== 'glied').map(p => ortBei(s, p.m).ll); })).addTo(karte);       // darüber die Internetkarte; fehlt eine Kachel, bleibt die eigene sichtbar
      if (!new URLSearchParams(location.search).has('ohnenetz')) {
        const netzkarte = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19, zIndex: 2, attribution: KARTE ? '' : '© OpenStreetMap'}).on('tileerror', ev => { ev.tile.style.visibility = 'hidden'; }).addTo(karte);
        window.addEventListener('online', () => netzkarte.redraw());
      }
      for (const e of ['touchstart', 'touchend', 'touchcancel']) $('karte').addEventListener(e, ev => { finger = ev.touches.length > 0; }, {passive: true});
      if (window.ResizeObserver) new ResizeObserver(() => karte.invalidateSize({pan: false})).observe($('karte'));      // Hinweisbalken ändern die Höhe
      karte.on('dragstart', () => { folgen = false; $('hier').hidden = false; });
    }
    if (F.ebene) F.ebene.remove(); F.ebene = L.layerGroup().addTo(karte); ich = null;
    for (const et of tag.etappen) { L.polyline(et.linie, {color: '#fff', weight: 10}).addTo(F.ebene); L.polyline(et.linie, {color: '#c4231c', weight: 6}).addTo(F.ebene); }
    for (const p of [...F.punkte].reverse()) { const o = ortBei(S, p.m).ll, g = p.art === 'start' || p.art === 'ziel'; L.marker(o, {interactive: false, zIndexOffset: g ? 50 : 0, icon: L.divIcon({className: 'pin' + (g ? ' gross' : p.art === 'foto' ? ' foto' : ''), html: p.nr, iconSize: [22, 22]})}).addTo(F.ebene); }
    karte.invalidateSize(); karte.fitBounds(L.latLngBounds(S.P), {padding: [20, 20]});
  }
  // ---- Pfeil: Das GPS meldet sich nur etwa einmal je Sekunde und liegt oft einige Meter daneben. Darum fährt der Pfeil auf der Strecke
  // mit dem letzten Tempo weiter und gleicht Abweichungen weich aus. Neben der Strecke zeigt er den echten Standort.
  function pfeilAuf(m, ll, kurs, v) {
    const d = F.da, z = F.z = {m, ll, kurs, v, seit: performance.now(), abM: 0, ab: [0, 0]}; if (!d) return bild(z.seit);
    if (m != null && d.m != null && Math.abs(d.m - m) < 150) { z.abM = d.m - m; z.ab = d.ab; }
    else { const o = m == null ? ll : ortBei(F.S, m).ll; if (dist(d.ll, o) < 150) z.ab = [d.ll[0] - o[0], d.ll[1] - o[1]]; }
  }
  function bild(jetzt) {
    const z = F.z, d = F.da; if (!z) return;
    const alter = Math.max(0, jetzt - z.seit) / 1000, rest = Math.exp(-alter / .7), voraus = z.v * Math.min(alter, F.probe ? .3 : 3), ab = [z.ab[0] * rest, z.ab[1] * rest];
    let m = null, ll = z.ll, kurs = z.kurs ?? d?.kurs ?? null;
    if (z.m != null) {
      const halt = F.punkte.find(p => p.art === 'ziel' && !p.weg && !p.erreicht)?.m ?? F.S.ende;
      m = Math.min(F.S.ende, Math.min(z.m + voraus, Math.max(z.m, halt)) + z.abM * rest); if (d?.m != null && z.v > 1 && m < d.m && d.m - m < 30) m = d.m;      // in Fahrt nie rückwärts ruckeln
      ll = ortBei(F.S, m).ll; kurs = kursBei(F.S, m);
    } else if (z.kurs != null && z.v > 1.5) ll = [ll[0] + voraus * Math.cos(rad(z.kurs)) / 111320, ll[1] + voraus * Math.sin(rad(z.kurs)) / (111320 * Math.cos(rad(ll[0])))];
    ll = [ll[0] + ab[0], ll[1] + ab[1]];
    if (kurs != null && d?.kurs != null) kurs = d.kurs + (((kurs - d.kurs) % 360 + 540) % 360 - 180) * (1 - Math.exp(-(jetzt - d.zeit) / 150));
    F.da = {m, ll, kurs, ab, zeit: jetzt}; maleIch(ll, kurs, jetzt);
  }
  function lauf(f) { let vor = 0; const schritt = z => { if (F !== f) return; requestAnimationFrame(schritt); if (z - vor < 30) return; vor = z; bild(Math.max(z, F.da?.zeit || 0)); }; requestAnimationFrame(schritt); }      // rund 30 Bilder je Sekunde schonen den Akku
  function maleIch(ll, kurs, jetzt) {
    if (!ich) ich = L.marker(ll, {interactive: false, zIndexOffset: 1000, icon: L.divIcon({className: 'ich', html: '<svg width="38" height="38" viewBox="-19 -19 38 38"><circle r="17" fill="#fff"/><circle r="14" fill="#1f4fa3"/><path d="M0 -10L7 7L0 3L-7 7Z" fill="#fff"/></svg>', iconSize: [38, 38]})}).addTo(F.ebene);
    else ich.setLatLng(ll);
    const p = ich.getElement().querySelector('path'); p.style.display = kurs == null ? 'none' : ''; if (kurs != null) p.setAttribute('transform', `rotate(${kurs.toFixed(1)})`);
    if (!folgen || finger || karte._animatingZoom) return;
    if (!F.gezoomt) { F.gezoomt = true; return karte.setView(ll, 16, {animate: false}); }
    const gr = karte.getSize(), weg = karte.latLngToContainerPoint(ll).subtract(gr.divideBy(2)).round();
    if (Math.abs(weg.x) > gr.x || Math.abs(weg.y) > gr.y) return karte.setView(ll, karte.getZoom(), {animate: false});
    if (weg.x || weg.y) { karte._rawPanBy(weg); karte.fire('move'); F.offen = true; }        // verschieben ohne Neuaufbau, neue Kacheln nur ab und zu
    if (F.offen && jetzt - (F.geladen || 0) > 700) { F.offen = false; F.geladen = jetzt; karte.fire('moveend'); }
  }
  const naechster = () => F.punkte.find(p => p.art !== 'start' && !p.weg && !p.erreicht);
  function male() {
    const n = F.blatt != null ? F.punkte[F.blatt] : naechster(), i = F.punkte.indexOf(n), d = F.punkte.slice(i + 1).find(p => p.art !== 'start');
    if (!n) { $('bild').innerHTML = ''; $('rest').textContent = t('Geschafft'); $('was').textContent = t('Ihr habt das Ende der Strecke erreicht.'); $('zusatz').textContent = $('dann').textContent = ''; }
    else {
      const rest = F.s == null ? null : n.m - F.s;
      $('bild').innerHTML = n.zeichen; $('rest').textContent = rest == null ? 'km ' + n.km : rest < 25 ? t('Jetzt') : weite(rest);
      $('was').textContent = n.text; $('zusatz').textContent = [n.hinweis, n.notiz, n.art === 'ziel' && n.zeit].filter(Boolean).join(' · ');
      $('dann').innerHTML = d && i >= 0 ? d.zeichen + `<span>${esc(t('Danach nach {0}: {1}', weite(d.m - n.m), d.text))}</span>` : '';
    }
    const ab = F.s == null ? null : F.s; $('stand').innerHTML = `<b>${ab == null ? '–' : 'km ' + zahl(Math.max(0, ab) / 1000, 1)}</b>${t('von {0} km', zahl(F.S.ende / 1000, 1))}`;
  }
  function warnung(text, ziel, ruhig) { $('warn').hidden = !text; if (!text) return; $('warn').className = ruhig ? 'ruhig' : ''; $('warn').querySelector('span').textContent = text; const a = $('warn').querySelector('a'); a.hidden = !ziel; if (ziel) a.href = `https://www.google.com/maps/dir/?api=1&destination=${ziel[0].toFixed(5)},${ziel[1].toFixed(5)}&travelmode=driving`; }

  // ---- Neuer Standort
  function standort(ll, genau, kurs, v) {
    if (!F) return;
    const jetzt = Date.now(), g = F.gut, her = g ? (jetzt - g.zeit) / 1000 : 0;
    if (!F.probe) {                               // grobe Funkmast-Standorte und unmögliche Sprünge auslassen
      if (genau > 100) { if (g ? her > 15 : !F.grob || jetzt - F.grob > 8000) { if (g || F.grob) warnung(t('GPS noch zu ungenau. Freie Sicht zum Himmel hilft. Bleibt das so: in den Handy-Einstellungen für den Browser den genauen Standort einschalten.'), null, true); F.grob ||= jetzt; } return; }
      if (g && dist(g.ll, ll) > (g.v + 5 * her) * her + 1.5 * (genau + g.genau) + 25 && (F.wild = (F.wild || 0) + 1) < 4) return;
    }
    F.wild = 0;
    if (v == null || Number.isNaN(v)) {           // manche Handys liefern kein Tempo: über einige Sekunden messen, sonst zählt das GPS-Zittern mit
      const h = F.spur ||= []; h.push([jetzt, ll]); while (h.length > 2 && jetzt - h[1][0] > 3000) h.shift();
      const dt = (jetzt - h[0][0]) / 1000; v = dt > .5 ? dist(h[0][1], ll) / dt : 0;
    }
    F.gut = {ll, genau, v, zeit: jetzt};
    const vor = F.letzte; if (vor && (kurs == null || Number.isNaN(kurs)) && dist(vor, ll) > 12) kurs = peilung(vor, ll);
    if (Number.isNaN(kurs)) kurs = null; if (!vor || dist(vor, ll) > 12) F.letzte = ll;
    const r = suche(F.S, ll, F.s, v > 3 ? kurs : null, F.s == null ? null : F.punkte.find(p => p.art === 'ziel' && !p.weg && !p.erreicht)?.m, F.sZeit ? 150 + 40 * (jetzt - F.sZeit) / 1000 : Infinity), grenze = Math.max(60, Math.min(150, 2 * genau));
    // Pfeil auf die Strecke setzen, solange Abstand und Fahrtrichtung passen. Umgeschaltet wird erst beim zweiten Mal, damit er nicht hin und her springt.
    const passt = r.d <= Math.max(25, Math.min(45, 1.5 * genau)) && (v <= 3 || kurs == null || [-12, 0, 12].some(x => winkel(kurs, kursBei(F.S, r.m + x)) <= 40));
    if (F.auf == null || passt === F.auf) { F.auf = passt; F.anders = 0; } else if (++F.anders > 1 || r.d > grenze) { F.auf = passt; F.anders = 0; }
    const still = v < 1 && F.z?.m != null && Math.abs(r.m - F.z.m) < 15;
    if (F.auf) pfeilAuf(still ? F.z.m : r.m, ll, null, still ? 0 : F.probe ? v * F.tempo : v); else pfeilAuf(null, ll, v > 1.5 ? kurs : null, v);
    if (F.steht) {                                // am Halt: Ruhe, bis das Auto wegfährt oder jemand „Weiter“ tippt
      const weg = dist(ll, ortBei(F.S, F.steht.m).ll); F.nahst = Math.min(F.nahst, weg); if (weg < F.nahst + 15 || (weg < 150 && v < 2)) return male();      // auch beim letzten Heranrollen offen lassen
      F.steht = null; $('halt').hidden = true;
    }
    if (r.d > grenze) {
      F.neben = (F.neben || 0) + 1; if (F.neben < 3 && F.s != null) return;
      if (F.s == null) warnung(t('Noch {0} bis zur Strecke.', weite(r.d)), r.d > 300 ? F.S.P[0] : null, true);
      else { const wieder = ortBei(F.S, Math.min(F.S.ende, r.m + 50)).ll; warnung(t('Neben der Strecke: {0} entfernt.', weite(r.d)), wieder); if (!F.gemeldet) { F.gemeldet = true; sprich(t('Ihr seid neben der Strecke. Bitte zurück zur Route.'), true); } }
      return male();
    }
    if (F.gemeldet) sprich(t('Ihr seid wieder auf der Strecke.'), true);
    F.neben = 0; F.gemeldet = false; warnung('');
    const erst = F.s == null; if (erst || r.m > F.s || r.m < F.s - 40) F.s = r.m; F.sZeit = jetzt;
    const z = F.punkte.find(p => p.art === 'ziel' && !p.weg && !p.erreicht); if (z && v < 2 && z.m - F.s < 300 && dist(ll, ortBei(F.S, z.m).ll) < 40) F.s = z.m;      // auf dem Parkplatz angekommen
    F.blatt = null; if (!F.probe) try { localStorage.setItem(F.merk, JSON.stringify([F.s, Date.now()])); } catch { /* privat */ }
    ansagen(erst, v); male();
  }
  function ansagen(erst, v) {
    let vorbei = null;
    for (const p of F.punkte) {
      const war = p.weg, gesagt = p.nah; p.weg = p.m < F.s - 5;
      if (p.weg && !war) vorbei = p; if (!p.weg && p.nah && p.m - F.s > 300) p.fern = p.nah = p.erreicht = false;      // wirklich zurückgefahren, nicht nur GPS-Zittern
      if (p.art === 'ziel' && !p.erreicht && !p.weg && p.m - F.s < 30) { p.erreicht = p.nah = true; F.steht = p; F.nahst = Infinity; if (!erst) { sprich(gesagt ? t('Ziel erreicht.') : `${satz(p)}. ${t('Ziel erreicht.')}`, !gesagt); halt(p); } return; }
    }
    const n = naechster(); if (!n) return;
    const rest = n.m - F.s, i = F.punkte.indexOf(n), d = F.punkte.slice(i + 1).find(p => p.art !== 'start');
    const nahe = Math.max(70, v * 6), fern = Math.max(400, v * 24), kurz = d && n.art !== 'ziel' && d.m - n.m < 150 ? t(', danach gleich {0}', d.art === 'ziel' ? satz(d) : klein(satz(d))) : '';
    if (rest <= nahe && !n.nah) { n.nah = n.fern = true; sprich((n.art === 'ziel' || n.art === 'foto' || n.eigen ? satz(n) : t('Jetzt {0}', klein(satz(n)))) + kurz + (n.hinweis ? '. ' + n.hinweis : ''), true); if (kurz) d.fern = true; navigator.vibrate?.(200); }
    else if (rest <= fern && !n.fern) { n.fern = true; if (rest > nahe + 80) sprich(t('In {0}: {1}', weiteWort(rest), satz(n)) + kurz); }
    else if (rest > 1500 && !n.lang && (erst || vorbei)) { n.lang = true; sprich(t('{0} auf der Strecke bleiben.', weiteWort(rest).replace('Kilometern', 'Kilometer'))); }
  }

  // ---- Halt und Liste
  const ablauf = p => (p.ablauf || []).map(a => a.art === 'prog' ? `<div class="prog"><b>${esc(a.titel)}</b>${a.zeilen.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : `<div class="weg"><b>${esc(a.titel)}</b> <small>${esc(a.info)}</small>${a.zeilen.map(x => `<p><span>${esc(x[0])}</span><span>${esc(x[1])}</span></p>`).join('')}</div>`).join('');
  function halt(p) { const n = F && naechster(); $('halt').querySelector('h1').textContent = p.text; $('halt').lastElementChild.innerHTML = `<p>${esc(p.zeit)}</p>${ablauf(p)}${n ? `<h2>${t('So geht es weiter')}</h2><div class="z"><span>${weite(n.m - p.m)}</span>${n.zeichen}<span>${esc(n.text)}</span></div>` : ''}`; $('halt').hidden = false; $('halt').scrollTop = 0; }
  $('halt').querySelector('button').onclick = () => { $('halt').hidden = true; if (F) { F.steht = null; if (F.s != null) { ansagen(false, 0); male(); } } };
  function zeigListe(tag, punkte, jetzt) {
    $('liste').querySelector('h1').textContent = tag.titel;
    $('liste').lastElementChild.innerHTML = punkte.map((p, i) => p.art === 'glied' ? `<div class="gl">${esc(p.text)}</div>` : `${p.art === 'start' ? `<h2>${esc(tag.etappen[p.et].von)} – ${esc(tag.etappen[p.et].nach)}</h2>` : ''}<button class="z${p === jetzt ? ' da' : ''}" data-i="${i}"><span><b>${p.nr}</b><small>km ${p.km}</small></span>${p.zeichen}<span>${esc(p.text)}${[p.hinweis, p.notiz, p.zeit].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}</span></button>${ablauf(p)}`).join('');
    $('liste').hidden = false; $('liste').scrollTop = 0; $('liste').querySelector('.da')?.scrollIntoView({block: 'center'});
  }
  $('liste').querySelector('button').onclick = () => { $('liste').hidden = true; };
  $('liste').lastElementChild.onclick = ev => {   // Antippen zeigt den Punkt; ohne Standort lässt sich so blättern
    const b = ev.target.closest('.z'); if (!b || !F) return;
    const p = F.alle[+b.dataset.i]; F.blatt = F.punkte.indexOf(p); folgen = false; $('hier').hidden = false; $('liste').hidden = true; male(); karte.setView(ortBei(F.S, p.m).ll, 16);
  };

  // ---- Start, Ende, Bildschirm wach halten
  async function wach() { try { if (F && !document.hidden) wache = await navigator.wakeLock?.request('screen'); } catch { /* Akku schwach oder nicht möglich */ } }
  document.addEventListener('visibilitychange', wach);
  function los(tag, probe) {
    const alle = tag.punkte.map(p => ({...p}));
    F = {tag, alle, punkte: alle.filter(p => p.art !== 'glied'), S: strecke(tag), s: null, merk: 'roadbook ' + location.pathname + ' ' + D.fassung + ' ' + D.tage.indexOf(tag)};
    if (!probe) try { const [s, zeit] = JSON.parse(localStorage.getItem(F.merk)) || []; if (Date.now() - zeit < 3 * 36e5 && s < F.S.ende - 200) F.s = s; } catch { /* neu */ }   // nach einer Pause weiter
    $('start').hidden = true; $('fahrt').hidden = false; folgen = true; $('hier').hidden = true; maleKarte(tag, F.S); male(); wach(); lauf(F);
    if (probe) {
      F.probe = true; sprich(t('Probefahrt.'), true); let m = 0; const f = F, dt = .25, tempo = +new URLSearchParams(location.search).get('tempo') || 4; f.tempo = tempo;
      f.uhr = setInterval(() => { if (!$('halt').hidden || !$('liste').hidden || f.pause) return; m += 16 * dt * tempo; const o = ortBei(f.S, Math.min(m, f.S.ende)); warnung(t('Probefahrt: vierfaches Tempo, ohne echten Standort.'), null, true); standort(o.ll, 5, o.kurs, 16); warnung(t('Probefahrt: vierfaches Tempo, ohne echten Standort.'), null, true); if (m > f.S.ende) clearInterval(f.uhr); }, dt * 1000);
      return;
    }
    sprich(t('Los geht’s. Gute Fahrt.'), true);
    if (!navigator.geolocation || !isSecureContext) return warnung(t('Der Standort geht nur über die Internetadresse (https). Blättern in der Liste funktioniert.'));
    warnung(t('Suche Standort …'), null, true);
    F.gps = navigator.geolocation.watchPosition(p => standort([p.coords.latitude, p.coords.longitude], p.coords.accuracy, p.coords.heading, p.coords.speed),
      f => warnung(t(f.code === 1 ? 'Standort ist nicht erlaubt. Bitte in den Einstellungen des Browsers freigeben. Blättern in der Liste geht trotzdem.' : 'Kein GPS-Empfang. Die Ansage läuft weiter, sobald der Standort da ist.'), null, f.code !== 1),
      {enableHighAccuracy: true, maximumAge: 1000, timeout: 20000});
  }
  $('ende').onclick = () => { if (!F.probe && !confirm(t('Fahrt beenden?'))) return; clearInterval(F.uhr); if (F.gps != null) navigator.geolocation.clearWatch(F.gps); window.speechSynthesis?.cancel(); wache?.release?.(); F.ebene.remove(); F = null; ich = null; warnung(''); $('fahrt').hidden = $('halt').hidden = true; $('start').hidden = false; };
  $('ton').onclick = () => { ton = !ton; $('ton').textContent = t(ton ? 'Ton an' : 'Ton aus'); $('ton').setAttribute('aria-pressed', ton); if (!ton) window.speechSynthesis?.cancel(); else sprich(t('Ansage an.')); };
  $('hier').onclick = () => { folgen = true; F.blatt = null; $('hier').hidden = true; if (ich) karte.setView(ich.getLatLng(), 16, {animate: false}); male(); };
  $('zur-liste').onclick = () => zeigListe(F.tag, F.alle, naechster());

  let netzText = 'Wird für unterwegs gespeichert …', netzGut = false;
  if (DATEN.logo) {
    const b = $('logo'); b.src = DATEN.logo; b.hidden = false; b.onerror = () => { b.hidden = true; };
    if (DATEN.banner) { $('oben').className = 'banner'; $('oben').prepend(b); }
  }
  const FEST = [...document.querySelectorAll('[data-t-de]')].map(x => [x, x.textContent]);
  function sprache(l) {
    sp = l; D = inhalt(l); document.documentElement.lang = l; stimme = null; if (window.speechSynthesis) stimmeSuchen(); for (const [x, de] of FEST) x.textContent = t(de); $('ton').textContent = t(ton ? 'Ton an' : 'Ton aus');
    $('sprachen').innerHTML = SPRACHEN.length > 1 ? SPRACHEN.map(k => `<button lang="${k}" data-l="${k}" aria-pressed="${k === l}">${NAME[k]}</button>`).join('') : ''; netz(netzText, netzGut);
  document.title = $('titel').textContent = D.titel;
  // Probefahrt nur über den Test-Link, den das Tool im Testmodus zeigt; der QR-Code im PDF führt ohne sie hierher
  const probe = new URLSearchParams(location.search).has('probe');
  $('tage').innerHTML = D.tage.map((g, i) => `<div class="tag"><b>${esc(g.datum || g.titel)}</b><p>${esc([g.datum && g.titel !== D.titel && g.titel, zahl(g.km / 1000, 1) + ' km', g.ab && t('Abfahrt {0}', t('{0} Uhr', g.ab))].filter(Boolean).join(' · '))}</p><div><button class="haupt" data-t="los" data-i="${i}">${t('Los geht’s')}</button><button data-t="lesen" data-i="${i}">${t('Roadbook lesen')}</button>${probe ? `<button data-t="probe" data-i="${i}">${t('Probefahrt')}</button>` : ''}</div></div>`).join('');
  $('tage').onclick = ev => { const {t: was, i} = ev.target.dataset; if (!was) return; if (was === 'lesen') zeigListe(D.tage[i], D.tage[i].punkte); else los(D.tage[i], was === 'probe'); };
    if (D.notfall) $('ruf').innerHTML = `<a class="knopf" href="tel:${esc(D.notfall.replace(/[^\d+]/g, ''))}">${t('Notfall')}: ${esc(D.notfall)}</a>`;
  }
  $('sprachen').onclick = ev => {
    const l = ev.target.dataset.l; if (!l) return; sprache(l);
    try { localStorage.setItem('roadbook sprache', l); } catch { /* privat */ }
    const u = new URL(location.href); if (u.searchParams.has('sprache')) { u.searchParams.set('sprache', l); history.replaceState(null, '', u); }      // nach Neuladen gilt die letzte Wahl
  };

  // ---- Offline-Speicher
  const netz = (text, gut) => { netzText = text; netzGut = gut; $('netz').textContent = t(text); $('netz').className = gut ? 'gut' : ''; };
  {                                              // QR-Code des gedruckten Roadbooks vor eigener Wahl vor Handysprache
    let merk = ''; try { merk = localStorage.getItem('roadbook sprache'); } catch { /* privat */ }
    const wunsch = [new URLSearchParams(location.search).get('sprache'), merk, ...(navigator.languages || []).map(l => l.slice(0, 2).toLowerCase())]; sprache(wunsch.find(l => SPRACHEN.includes(l)) || SPRACHEN[0]);
  }
  if (!('serviceWorker' in navigator) || !isSecureContext) netz('Hier nur als Vorschau. Standort und Offline-Betrieb gehen, sobald die Seite im Internet liegt.');
  else {
    const alt = navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (alt && !F) location.reload(); });      // neue Fassung vom Veranstalter
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => netz(KARTE ? 'Bereit für unterwegs, auch ohne Internet. Die Karte entlang der Strecke ist gespeichert.' : 'Bereit für unterwegs, auch ohne Internet. Nur der Kartenhintergrund braucht Netz.', true))
      .catch(() => netz(navigator.serviceWorker.controller ? 'Kein Internet, aber gespeichert: Es kann losgehen.' : 'Konnte nicht gespeichert werden. Bitte mit Internet neu laden, nicht im privaten Modus.', !!navigator.serviceWorker.controller));
  }
})();
