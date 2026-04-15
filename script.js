/**
 * Fönsterputskalkyl – script.js
 *
 * Prissättningslogik:
 *  - Alla inmatade priser är EX. moms
 *  - Moms (25%) läggs till som en egen rad
 *  - RUT = 50% av arbetskostnad inkl. moms (ej resa/material)
 *  - Startavgift och material ingår EJ i RUT-underlaget
 *  - Spröjstillägg ingår i RUT-underlaget (det är arbete)
 */

const VAT_RATE = 0.25;  // 25% moms
const RUT_RATE = 0.50;  // 50% RUT-avdrag på arbete

// ── Standardpriser per typ (efter RUT) ──
// Efter RUT = ex. moms × 1.25 × 0.50 = ex. moms × 0.625
const DEFAULT_PRICES = {
  utsida:    30,   // kr per ruta efter RUT
  badasidor: 50,   // kr per ruta efter RUT
};

const SUGGESTED_RANGES = {
  utsida:    { min: 25, max: 40 },
  badasidor: { min: 40, max: 65 },
};

// ── State ──
let state = {
  antal:         31,
  putsning:      'utsida',
  prisPerRuta:   DEFAULT_PRICES.utsida,  // efter RUT
  startavgift:   20,
  material:      10,
  gbgTillagg:    'none',
  sprojs:        0,
  sprojsTillagg: 0,
  subcontractor: false,
  subSplit: 70,  // underkonsultens andel i %
};

// ── Formattering ──
function kr(n) {
  return Math.round(n).toLocaleString('sv-SE') + ' kr';
}

// ── Beräkningar ──
function calculate() {
  const { antal, putsning, prisPerRuta, startavgift, material, gbgTillagg, sprojs, sprojsTillagg } = state;

  // prisPerRuta är priset efter RUT per ruta
  // efter RUT = ex. moms × 1.25 × 0.50, alltså ex. moms = efter RUT / 0.625
  const RUT_FACTOR = (1 + VAT_RATE) * RUT_RATE; // 0.625
  const prisPerRutaExMoms = prisPerRuta / RUT_FACTOR;

  // Storstadsmultiplikator
  const gbgMulti = gbgTillagg === 'none' ? 1 : gbgTillagg === 'low' ? 1.10 : 1.20;

  // Justerat pris per ruta (ex. moms) med storstadstillägg
  const justPrisPerRutaEx = prisPerRutaExMoms * gbgMulti;

  // Antal rutor
  const normalRutor = Math.max(antal - sprojs, 0);
  const sprojsRutor = Math.min(sprojs, antal);

  // Arbete ex. moms (bas utan storstadstillägg)
  const arbeteBasEx = antal * prisPerRutaExMoms;

  // Storstadstillägg ex. moms (separat post)
  const gbgExtraEx = antal * (justPrisPerRutaEx - prisPerRutaExMoms);

  // Spröjstillägg ex. moms (med storstadsmultiplikator)
  const sprojsExtraEx = sprojsRutor * sprojsTillagg * gbgMulti;

  // Totalt arbete ex. moms (arbete + storstadstillägg + spröjs = RUT-underlag)
  const arbeteExTotalt = arbeteBasEx + gbgExtraEx + sprojsExtraEx;

  // Summa ex. moms
  const totalEx = arbeteExTotalt + startavgift + material;

  // Moms
  const totalMoms = totalEx * VAT_RATE;

  // Totalt inkl. moms
  const totalInkl = totalEx + totalMoms;

  // RUT = 50% av arbete inkl. moms (startavgift & material ingår ej)
  const arbeteInkl = arbeteExTotalt * (1 + VAT_RATE);
  const rutAvdrag = arbeteInkl * RUT_RATE;

  // Din intäkt ex. moms = totalt ex. moms (kund + Skatteverket)
  const dinIntakt = totalEx;

  // Kunden betalar
  const kundBetalar = totalInkl - rutAvdrag;

  return {
    antal, sprojs, sprojsRutor, normalRutor,
    arbeteBasEx, gbgExtraEx, sprojsExtraEx,
    arbeteExTotalt,
    startavgift, material,
    totalEx, totalMoms, totalInkl,
    arbeteInkl, rutAvdrag, dinIntakt, kundBetalar,
    // Pris per ruta = bara putsning
    perRutaInklMoms: justPrisPerRutaEx * (1 + VAT_RATE),
    perRutaEfterRut: prisPerRuta * gbgMulti,
  };
}

// ── DOM-uppdatering ──
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
function setClass(id, cls, on) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle(cls, on);
}

function render() {
  const c = calculate();

  // Summary cards
  setText('res-total-ex',         kr(c.totalEx));
  setText('res-moms',             kr(c.kundBetalar));
  setText('res-before-rut',       kr(c.totalInkl));
  setText('res-after-rut',        kr(c.dinIntakt));
  setText('res-per-ruta-before',  kr(c.perRutaInklMoms));
  setText('res-per-ruta-after',   kr(c.perRutaEfterRut));
  setText('res-rut-savings',      kr(c.rutAvdrag));

  // Arbete-rad
  const putsText = state.putsning === 'utsida' ? 'utsida' : 'ut- & insida';
  setText('bd-arbete-label', `Arbete – ${c.antal} rutor (${putsText})`);
  setText('bd-arbete-ex',    kr(c.arbeteBasEx));

  // Spröjs-rad
  const hasSpröjs = c.sprojsRutor > 0;
  setClass('row-sprojs', 'hidden', !hasSpröjs);
  if (hasSpröjs) {
    setText('bd-sprojs-label', `Spröjstillägg (${c.sprojsRutor} rutor)`);
    setText('bd-sprojs-ex',    kr(c.sprojsExtraEx));
  }

  // Storstadstillägg
  const hasGbg = state.gbgTillagg !== 'none';
  setClass('row-gbg', 'hidden', !hasGbg);
  if (hasGbg) {
    setText('bd-gbg-ex', kr(c.gbgExtraEx));
  }

  // Startavgift
  const hasStart = c.startavgift > 0;
  setClass('row-start', 'hidden', !hasStart);
  if (hasStart) {
    setText('bd-start-ex', kr(c.startavgift));
  }

  // Material
  const hasMat = c.material > 0;
  setClass('row-material', 'hidden', !hasMat);
  if (hasMat) {
    setText('bd-mat-ex', kr(c.material));
  }

  // Totaler
  setText('bd-total-ex',    kr(c.totalEx));
  setText('bd-total-moms',  kr(c.totalMoms));
  setText('bd-total-inkl',  kr(c.totalInkl));

  // RUT och kund
  setText('bd-rut',      '− ' + kr(c.rutAvdrag));
  setText('bd-customer', kr(c.dinIntakt));

  // Subcontractor
  if (state.subcontractor) {
    const subPct = state.subSplit / 100;
    const myPct = 1 - subPct;
    setText('sub-me-label',   `Du får (${Math.round(myPct * 100)}%)`);
    setText('sub-them-label', `Underkonsult får (${Math.round(subPct * 100)}%)`);
    setText('res-sub-me',     kr(c.dinIntakt * myPct));
    setText('res-sub-them',   kr(c.dinIntakt * subPct));
  }
}

// ── Event handlers ──

// Antal fönster
const antalSlider = document.getElementById('antal');
const antalInput  = document.getElementById('antal-input');

antalSlider.addEventListener('input', () => {
  state.antal = parseInt(antalSlider.value);
  antalInput.value = state.antal;
  render();
});
antalInput.addEventListener('input', () => {
  let v = parseInt(antalInput.value) || 1;
  v = Math.min(Math.max(v, 1), 200);
  state.antal = v;
  antalSlider.value = Math.min(v, 100);
  render();
});

// Pris per ruta
const prisRutaSlider = document.getElementById('pris-ruta');
prisRutaSlider.addEventListener('input', () => {
  state.prisPerRuta = parseInt(prisRutaSlider.value);
  setText('pris-ruta-val', state.prisPerRuta + ' kr');
  render();
});

// Startavgift
document.getElementById('startavgift').addEventListener('input', function () {
  state.startavgift = parseInt(this.value);
  setText('startavgift-val', kr(state.startavgift));
  render();
});

// Material
document.getElementById('material').addEventListener('input', function () {
  state.material = parseInt(this.value);
  setText('material-val', kr(state.material));
  render();
});

// Spröjsar
document.getElementById('sprojs').addEventListener('input', function () {
  state.sprojs = parseInt(this.value);
  setText('sprojs-val', state.sprojs + ' st');
  render();
});
document.getElementById('sprojs-tillagg').addEventListener('input', function () {
  state.sprojsTillagg = parseInt(this.value);
  setText('sprojs-tillagg-val', state.sprojsTillagg + ' kr');
  render();
});

// Putsning toggle
document.getElementById('putsning-toggle').addEventListener('click', (e) => {
  const btn = e.target.closest('.toggle-btn');
  if (!btn) return;
  document.querySelectorAll('#putsning-toggle .toggle-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.putsning = btn.dataset.value;

  const defaultP = DEFAULT_PRICES[state.putsning];
  state.prisPerRuta = defaultP;
  prisRutaSlider.value = defaultP;
  setText('pris-ruta-val', defaultP + ' kr');

  const range = SUGGESTED_RANGES[state.putsning];
  setText('pris-suggested-label', `Rekommenderat: ${range.min}–${range.max} kr`);

  render();
});

// Göteborgs toggle
document.getElementById('gbg-toggle').addEventListener('click', (e) => {
  const btn = e.target.closest('.toggle-btn');
  if (!btn) return;
  document.querySelectorAll('#gbg-toggle .toggle-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.gbgTillagg = btn.dataset.value;
  render();
});

// Subcontractor toggle
document.getElementById('sub-toggle').addEventListener('change', function () {
  state.subcontractor = this.checked;
  document.getElementById('sub-cards').classList.toggle('hidden', !this.checked);
  render();
});

// Subcontractor split
document.getElementById('sub-split').addEventListener('input', function () {
  state.subSplit = parseInt(this.value);
  setText('sub-split-val', state.subSplit + '%');
  render();
});

// ── Init ──
render();
