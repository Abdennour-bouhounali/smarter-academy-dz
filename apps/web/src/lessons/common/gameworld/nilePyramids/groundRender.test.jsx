/** The screens of a stage on a story's ground (the shared contract), rendered without a DOM. */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { GroundFact, Register, RopeChip, StoryCard } from './NilePyramids';
import { WORLD_TEXT, withStory } from './strings';

const plain = (html) => html.replace(/<annotation[^>]*>.*?<\/annotation>/g, '').replace(/<[^>]+>/g, ' ');
const gameOf = (text = {}, mission = null) => ({
  T: withStory(WORLD_TEXT, text),
  drop() {},
  plant() {},
  story: { mission },
});

describe('a stage on the story’s ground on screen', () => {
  it('a planting slide shows TWO acts: plant here (Enter) and put the rope down (E); its knot signed in the hook only', () => {
    const out = renderToString(<RopeChip rope={{ knots: -24, plant: true }} game={gameOf()} />);
    expect(out).toContain('data-np-rope="-24"');
    expect(out).toContain('data-np-plant');
    expect(out).toContain('data-np-drop');
    expect(plain(out)).toContain(WORLD_TEXT.prompt.plant);
    expect(plain(out)).toContain(WORLD_TEXT.prompt.drop);
    expect(plain(out)).toMatch(/\b24\b/);
    expect(plain(out)).not.toContain('-24');
    // a measuring slide keeps lesson 1's one button
    const one = renderToString(<RopeChip rope={{ knots: 14 }} game={gameOf()} />);
    expect(one).not.toContain('data-np-plant');
    expect(plain(one)).toContain(WORLD_TEXT.hud.drop);
  });

  it('a judged try’s fact: the story’s words for the step, else for every step, else the world’s — never a size', () => {
    const v = { kind: 'judge', judge: 'carry', fact: 'under', step: 'N', planted: 'N' };
    const world = renderToString(<GroundFact verdict={v} game={gameOf()} />);
    expect(world).toContain('data-np-carry="under"');
    expect(world).toContain('data-np-planted="N"');
    expect(plain(world)).toContain(WORLD_TEXT.ground.fact.carry.under);
    const all = renderToString(<GroundFact verdict={v} game={gameOf({ fact: { under: 'stops before the bank' } })} />);
    expect(plain(all)).toContain('stops before the bank');
    const own = renderToString(
      <GroundFact verdict={v} game={gameOf({ fact: { under: 'x', N: { under: 'canal 1 stops' } } })} />,
    );
    expect(plain(own)).toContain('canal 1 stops');
    const lots = renderToString(
      <GroundFact verdict={{ kind: 'judge', judge: 'lots', fact: 'over', step: 'lot' }} game={gameOf()} />,
    );
    expect(lots).toContain('data-np-lots="over"');
    const between = renderToString(<GroundFact verdict={{ kind: 'between', m: 27, step: 'pBC' }} game={gameOf()} />);
    expect(between).toContain('data-np-between="27"');
    expect(plain(between)).toMatch(/27/);
    expect(plain(between)).toMatch(/28/);
  });

  it('a row the story’s help lights is marked', () => {
    const out = renderToString(
      <Register reg={{ title: 't', rows: [{ id: 'AM', tex: 'AM = 30', kind: 'measured', lit: true }] }} />,
    );
    expect(out).toContain('data-np-lit');
    expect(out).toContain('is-lit');
  });

  it('a mission card with `step` and `verdict` still opens on its lines and its check', () => {
    const mission = {
      title: 'm',
      lead: ['$AB = 6$'],
      step: true,
      lines: () => [],
      check: () => 'ok',
      verdict: () => ({ points: { A: [0, 0], B: [6, 0] }, segments: [] }),
    };
    const out = renderToString(<StoryCard kind="mission" game={gameOf({}, mission)} />);
    expect(out).toContain('data-np-mission');
    expect(out).toContain('data-np-card-check');
    expect(out).not.toContain('data-np-card-continue');
  });
});
