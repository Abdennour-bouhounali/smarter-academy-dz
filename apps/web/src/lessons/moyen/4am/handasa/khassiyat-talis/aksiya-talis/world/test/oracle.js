/**
 * The tests' own answers (never handed to the world): the points a right plant makes, and the round of each part of the
 * two experiments (`inquiries.js › PLANT_INQUIRY`, `EXTEND_INQUIRY`, in the order their `rounds` are written).
 */
import { FIELD_RIGHT, POINTS, SITE, YARD_RIGHT, pair, pointAt } from '../math';

/** N and Q on the field, D′ in the yard — where the right plants stand. */
export const RIGHT_POINTS = {
  N: pointAt(POINTS.field.A, POINTS.field.C, FIELD_RIGHT.AN),
  Q: pointAt(POINTS.field.A, POINTS.field.C, FIELD_RIGHT.AQ),
  "D'": pair(SITE.yard.cos, SITE.yard.sin).on(2, YARD_RIGHT.OD2),
};

/** 🔁: his two canals, R3a (his side), R3b (the other side), R4 (the rope that lands twice). */
export const PLANT_ROUNDS = { canal1: 0, canal2: 1, R3a: 2, R3b: 3, R4: 4 };
/** 🧭: the apprentice's track, his own stake, X2, X4, X5. */
export const EXTEND_ROUNDS = { apprentice: 0, his: 1, X2: 2, X4: 3, X5: 4 };
