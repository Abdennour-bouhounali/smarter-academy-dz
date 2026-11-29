import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { SCARVES, SKINS, OUTFITS } from '../../manipulations/primitives/kidFigure.js';
import { makeKid } from './kidFigure3d';

const colours = (g) => {
  const out = new Set();
  g.traverse((o) => o.material?.color && out.add(`#${o.material.color.getHexString().toUpperCase()}`));
  return out;
};

describe('the 3D child — the counterpart of KidFigure (design UNIT9_L4 §2.4)', () => {
  it('a girl of 1,45 m: the crown at her height, the soles on the ground', () => {
    const k = makeKid({ girl: true });
    k.group.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(k.group);
    expect(b.min.y).toBeCloseTo(0, 2);
    expect(Math.abs(b.max.y - 1.45)).toBeLessThan(0.04);
    expect(k.height).toBe(1.45);
  });
  it('she is in Islamic dress: the scarf’s colour covers her head, the tunic reaches the ankles; no hair is drawn', () => {
    const k = makeKid({ girl: true, scarf: 'lavender', outfit: 'teal', skin: 'wheat' });
    const c = colours(k.group);
    expect(c.has(SCARVES.lavender.main)).toBe(true);
    expect(c.has(OUTFITS.teal.top)).toBe(true);
    expect(c.has(SKINS.wheat.skin)).toBe(true);
    // the tunic's hem is near the soles
    let lowest = Infinity;
    k.group.updateMatrixWorld(true);
    k.group.traverse((o) => {
      if (o.isMesh && o.material.color.getHex() === new THREE.Color(OUTFITS.teal.top).getHex()) {
        const b = new THREE.Box3().setFromObject(o);
        lowest = Math.min(lowest, b.min.y);
      }
    });
    expect(lowest).toBeLessThan(0.1);
  });
  it('what she holds follows her hand; her poses change her arm', () => {
    const k = makeKid();
    const stick = new THREE.Object3D();
    k.hand.add(stick);
    k.group.updateMatrixWorld(true);
    const before = new THREE.Vector3().setFromMatrixPosition(stick.matrixWorld);
    k.pose('hold');
    for (let i = 0; i < 60; i += 1) k.update(1 / 30);
    k.group.updateMatrixWorld(true);
    const after = new THREE.Vector3().setFromMatrixPosition(stick.matrixWorld);
    expect(after.distanceTo(before)).toBeGreaterThan(0.1);
  });
  it('a boy wears a hoodie and has hair', () => {
    const c = colours(makeKid({ girl: false, outfit: 'blue', hair: 'black' }).group);
    expect(c.has(OUTFITS.blue.top)).toBe(true);
    expect(c.has('#231815')).toBe(true);
  });
});
