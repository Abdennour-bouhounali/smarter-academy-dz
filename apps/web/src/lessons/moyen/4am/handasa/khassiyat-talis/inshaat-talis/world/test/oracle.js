/** The tests' own answers (never handed to the world). */
import { GIVENS, NUMBERS } from '../math';

const MI = GIVENS.mission;
const MN = NUMBERS.mission;
/** BS = (7/3)√85: its coefficient, from its exact value. */
const [BS_N, BS_D] = ((k) => (k.includes('/') ? k.split('/') : [k, '1']))(MN.BS.split('√')[0]);
/** The right card of the mission « الحقل الجديد ». */
export const RIGHT_MISSION = {
  bc2: MN.BC2,
  sp: String(MI.S.p),
  sq: String(MI.S.q),
  ss: 'opposite',
  rn: String(MI.S.p),
  rd: String(MI.S.p + MI.S.q),
  bn: BS_N,
  bd: BS_D,
  wp: String(MI.W.p),
  wq: String(MI.W.q),
  ws: 'same',
  wat: 'afterC',
};
