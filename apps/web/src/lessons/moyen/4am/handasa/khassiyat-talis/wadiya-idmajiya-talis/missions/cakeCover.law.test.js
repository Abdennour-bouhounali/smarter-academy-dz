import { describe, expect, it } from 'vitest';
import { M2S, write } from './numbers';
import {
  GLASS,
  LAYERS,
  MOULD_TOP,
  POINTS,
  SIZE,
  STALL,
  TAPES,
  axialFace,
  bake,
  classmate,
  coverRadius,
  coverText,
  crackAt,
  dims,
  edgeRoom,
  INSET_MAX,
  fit,
  flatFace,
  layersFit,
  layersWord,
  nextGlass,
  pour,
  statementLabels,
  tieAt,
  toStall,
} from './cakeCover.law';

/** Is the point p on the segment [a, b] (floats, cm)? */
const onSegment = (p, a, b) =>
  Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < 1e-9 &&
  Math.min(a[1], b[1]) - 1e-9 <= p[1] &&
  p[1] <= Math.max(a[1], b[1]) + 1e-9;

describe('the cake law — the cover, the cake, the layers (design v9.1, v9.2)', () => {
  it('draws the statement’s sizes: SO 38, OA 20, the mould 30, the cake 15, the tallest 9,5', () => {
    expect(SIZE).toEqual({ SO: 38, OA: 20, D: 30, r: 15, h: 9.5 });
    expect(coverRadius(0)).toBe(20);
    expect(coverRadius(38)).toBe(0);
    expect(coverRadius(9.5)).toBeCloseTo(15, 12);
  });
  it('a cake of any height under the cover: gap, touch exactly at 9,5, pierce — EXACT', () => {
    expect(fit(write(M2S.h))).toBe('touch');
    expect(fit('9,4')).toBe('gap');
    expect(fit('9,6')).toBe('pierce');
    expect(fit(write(M2S.SI))).toBe('pierce');
    expect(fit('0')).toBe('none');
    expect(fit('-19')).toBe('none');
  });
  it('Sara’s layers: a gap up to 9, it pierces from 10, NEVER exactly touching (the answer is no whole number)', () => {
    expect(LAYERS).toEqual({ max: 12, cm: 1 });
    expect(layersFit(0)).toBe('empty');
    for (let n = 1; n <= 9; n += 1) expect(layersFit(n), n).toBe('gap');
    for (let n = 10; n <= LAYERS.max; n += 1) expect(layersFit(n), n).toBe('pierce');
    expect(Array.from({ length: LAYERS.max }, (_, k) => layersFit(k + 1))).not.toContain('touch');
    // the cover's radius at 9 is 15,26… (a gap), at 10 14,73… (it pierces)
    expect(coverRadius(9)).toBeCloseTo(15.263, 3);
    expect(coverRadius(10)).toBeCloseTo(14.737, 3);
    // the crack: the cylinder's wall (r = 15) meets the cone at 9,5
    expect(crackAt()).toEqual({ y: 9.5, r: 15 });
    expect(['لا طبقة', 'طبقة واحدة', 'طبقتان', '9 طبقات', '11 طبقة'].join()).toBe(
      [0, 1, 2, 9, 11].map(layersWord).join(),
    );
  });
});

describe('the cutting glass: two places only (gate 6, condition 2)', () => {
  it('cycles off → through the axis → horizontal → off; no other place', () => {
    expect(GLASS.places).toEqual(['off', 'axis', 'flat']);
    expect(['off', 'axis', 'flat'].map(nextGlass)).toEqual(['axis', 'flat', 'off']);
    expect(GLASS.flat.min).toBeGreaterThan(0);
    expect(GLASS.flat.max).toBeLessThan(SIZE.SO);
  });
  it('through the axis: the TRUE axial section — the isosceles triangle, the half SOA, M on [SA], (IM) ∥ (OA)', () => {
    const f = axialFace();
    const { S, O, A, I, M, N } = f.points;
    expect(f.tri).toEqual([S, A, [-A[0], 0]]);
    expect(f.half).toEqual([O, S, A]);
    expect(S).toEqual([0, 38]);
    expect(A).toEqual([20, 0]);
    expect(I).toEqual([0, 9.5]);
    expect(N).toEqual([15, 0]);
    // M on the cover's side [SA], at the cake's top; I on the axis; N under M
    expect(onSegment(M, S, A)).toBe(true);
    expect(M[1]).toBe(I[1]);
    expect(M[0]).toBe(N[0]);
    // (IM) ∥ (OA): both horizontal
    expect(I[1] - M[1]).toBe(0);
    expect(f.parallel).toEqual([
      ['I', 'M'],
      ['O', 'A'],
    ]);
    // the planned cake's outline is MNN′M′ (dashed); no cake until Sara spreads layers or bakes
    expect(f.outline).toEqual([
      [-15, 0],
      [15, 0],
      [15, 9.5],
      [-15, 9.5],
    ]);
    expect(f.cake).toBeNull();
    expect(axialFace({ top: 10 }).cake[2]).toEqual([15, 10]);
    // a cake of 10 cm: its top corner is outside the triangle (it pierces)
    expect(coverRadius(10)).toBeLessThan(15);
  });
  it('horizontal: two circles — the cover’s shrinking as the glass rises, the cake’s (15) under its top', () => {
    expect(flatFace(6, { top: null })).toEqual({ y: 6, cover: coverRadius(6), cake: null, outline: 15 });
    expect(flatFace(6, { top: 8 }).cake).toBe(15);
    expect(flatFace(9, { top: 8 }).cake).toBeNull();
    expect(flatFace(12, {}).outline).toBeNull();
    expect(flatFace(20, {}).cover).toBeLessThan(flatFace(6, {}).cover);
    expect(flatFace(38, {}).cover).toBeNull();
  });
});

describe('the tape: the statement’s lengths only, and it checks them', () => {
  it('three lines — the mould 30, O → A 20, the axis’s ruler 38 — none on [IO], [SI] or [IM]', () => {
    expect(Object.keys(TAPES).sort()).toEqual(['OA', 'SO', 'mould']);
    expect([TAPES.mould.mark, TAPES.OA.mark, TAPES.SO.mark]).toEqual([30, 20, 38]);
    for (const t of Object.values(TAPES)) expect(t.max).toBeGreaterThan(t.mark);
    expect(tieAt(TAPES.mould, 30)).toMatchObject({ tied: true });
    expect(tieAt(TAPES.mould, 30).say).toMatch(/^الشريط يقرأ \u2066\d+\u00a0cm\u2069: كما في نصّ التمرين\.$/);
    expect(tieAt(TAPES.SO, 37)).toEqual({ tied: false, say: 'الشريط يقرأ \u206637\u00a0cm\u2069.' });
    // the mould's tape lies across its rim, from one side to the other
    expect(TAPES.mould.from.x + TAPES.mould.mark).toBeCloseTo((STALL.mould.x - STALL.O.x) * 100 + 15, 9);
    expect(TAPES.mould.from.y).toBeGreaterThan(MOULD_TOP);
  });
  it('each tape and each thing has its lit point, in front of the counter or at its ends', () => {
    expect(POINTS.map((p) => p.id)).toEqual(['glass', 'sara', 'cover', 'OA', 'SO', 'mould']);
    for (const p of POINTS) {
      const inside = p.stand.x > STALL.counter.x0 && p.stand.x < STALL.counter.x1;
      if (inside) expect(p.stand.z, p.id).toBeGreaterThan(STALL.counter.z1 + 0.4);
      expect(p.stand.x >= STALL.walk.x0 && p.stand.x <= STALL.walk.x1, p.id).toBe(true);
    }
    // no two lit points within each other's reach
    for (const a of POINTS)
      for (const b of POINTS)
        if (a !== b) expect(Math.hypot(a.stand.x - b.stand.x, a.stand.z - b.stand.z)).toBeGreaterThan(a.r + b.r - 0.05);
  });
});

describe('the statement in the scene, and the consequences of his answers', () => {
  it('every number of the statement is a label (« 38 cm », « 20 cm », « 30 cm »), every letter too, « ؟ » on [IO]', () => {
    const t = statementLabels().map((l) => l.text);
    expect(t).toEqual(expect.arrayContaining(['38 cm', '20 cm', '30 cm', 'S', 'O', 'A', 'I', 'M', 'N', '؟']));
    expect(statementLabels({ io: '9,5' }).find((l) => l.id === 'IO').text).toBe('9,5 cm');
    // S follows the lifted cover
    const s0 = statementLabels().find((l) => l.id === 'S').at.y;
    expect(statementLabels({ cover: 'up' }).find((l) => l.id === 'S').at.y).toBeGreaterThan(s0);
    // no two labels on one place
    const at = statementLabels().map((l) => `${l.at.x},${l.at.y},${l.at.z}`);
    expect(new Set(at).size).toBe(at.length);
    // the 38 cm dimension line runs up the ruler from the tray to S's height
    const d = dims();
    expect(d.SO.b.y - d.SO.a.y).toBe(38);
    expect(d.OA.b.x - d.OA.a.x).toBe(20);
    expect(d.D.b.x - d.D.a.x).toBeCloseTo(30, 9);
  });
  it('no label holds a number the paper asks (9,5, 28,5, 2137,5, 6715, 15200) before his answer', () => {
    const t = statementLabels()
      .map((l) => l.text)
      .join(' ');
    for (const x of ['9,5', '28,5', '2137,5', '6715', '15200', '225', '142,5']) expect(t).not.toContain(x);
  });
  it('his cake baked at his h touches, leaves a gap or pierces; his volume poured rises to V ÷ 225', () => {
    expect(bake('9,5')).toEqual({ h: 9.5, fit: 'touch' });
    expect(bake('28,5').fit).toBe('pierce');
    expect(bake('7').fit).toBe('gap');
    expect(pour(write(M2S.V))).toMatchObject({ height: '9,5', verdict: 'line' });
    expect(pour(write(M2S.wrong.Vthird))).toMatchObject({ verdict: 'short' });
    expect(pour(write(M2S.wrong.Vflat)).verdict).toBe('short');
    expect(pour(write(M2S.wrong.VD))).toMatchObject({ height: '38', verdict: 'over', shown: STALL.mould.h });
    expect(pour('2400').verdict).toBe('above');
  });
  it('the classmate’s cake: radius 30 at 9,5, wider than the cover’s base 20; the cover’s volume as he typed it', () => {
    expect(classmate()).toEqual({ r: 30, h: 9.5, wider: true });
    expect(coverText('15200', '3')).toBe('15200/3 π cm³');
    expect(coverText('15200', '1')).toBe('15200 π cm³');
  });
  it('puts the solids on the tray of the counter, the apex at 1,28 m from the floor (gate 6, note 6)', () => {
    expect(STALL.counter.h).toBe(0.9);
    expect(STALL.counter.x1 - STALL.counter.x0).toBeCloseTo(1.6, 12);
    expect(toStall({ x: 0, y: 38, z: 0 }).y).toBeCloseTo(1.295, 9);
    expect(STALL.zero * 2.15).toBeLessThan(1.3);
    // Zero is the helper, never the subject: under a metre, his head below the cover's apex
    expect(STALL.zero * 2.15).toBeLessThan(1.0);
  });
  it('the close-up at M writes the TRUE room between the top edge and the cover (the polish)', () => {
    // 9 layers: 20 × 29 / 38 − 15 = 5/19 cm of room, written to the hundredth with « ≈ »
    expect(edgeRoom(9)).toMatchObject({ fit: 'gap', value: '≈ 0,26 cm' });
    expect(edgeRoom(9).room).toBeCloseTo(5 / 19, 12);
    expect(edgeRoom(9).word).toMatch(/فراغ/);
    // the touch, exactly at h = 9,5: no room at all
    expect(edgeRoom('9,5')).toMatchObject({ fit: 'touch', room: 0, value: '0 cm' });
    // 10 layers: the cake goes 10 − 9,5 = 0,5 cm through the cover — its TRUE depth, not the 9 layers' number again
    // (gate B, note 1: two equal numbers made 9,5 a guess)
    expect(edgeRoom(10)).toMatchObject({ fit: 'pierce', value: '0,5 cm' });
    expect(edgeRoom(10).depth).toBeCloseTo(0.5, 12);
    expect(edgeRoom(10).room).toBeCloseTo(-5 / 19, 12);
    expect(edgeRoom(10).word).toMatch(/تخترق/);
    expect(edgeRoom(10).value).not.toBe(edgeRoom(9).value);
    // 11 layers: 1,5 cm; a room that is not a whole number of hundredths is written with « ≈ » (1 layer)
    expect(edgeRoom(11).value).toBe('1,5 cm');
    expect(edgeRoom(1).value.startsWith('≈ ')).toBe(true);
    // the baked 28,5 (the SI mistake): 19 cm through, beyond what the close-up frames — and never « 19,00 »
    expect(edgeRoom('28,5')).toMatchObject({ value: '19 cm' });
    expect(edgeRoom('28,5').size).toBeGreaterThan(INSET_MAX);
  });
});
