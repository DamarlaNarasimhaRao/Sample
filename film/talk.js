// Two people indoors at night: talking, listening, a thing in the hand, lamp light that goes out, Telugu bubbles
import * as T from 'three'; import {makeActor} from './actor.js'; import {rest} from './cast/mani/index.js'; import {ss, mix, lamp, hold} from './kit.js';
export const seconds = 7, CUTS = [2.3, 4.4], air = 'room', ground = false; const [C1, C2] = CUTS, OFF = 5.1;
const NIGHT = {sun: 0, colour: '#8fa6ff', dir: [-.6, .5, .2], sky: ['#0a1030', '#16224c', '#2a3a6a'], exposure: 1.08}, ON = {...NIGHT, hemi: ['#ffe2c0', '#6a4a3c', .5], env: .32}, DARK = {...NIGHT, hemi: ['#7f95e0', '#2c2c48', .34], env: .1};
export const light = (t) => t < OFF ? ON : DARK;
const MX = -1.22, AX = -.42, Z = .1, FLOOR = .16;
export function build(LIB, world) {
  LIB.place(LIB.make('RM-001', {front: 'open'}), world, 0, 0, 0, 0);
  const plate = LIB.make('ST-001'); LIB.place(plate, world, 0, 0, 0);                         // the empty steel glass in his hand
  const main = lamp(world, [-.8, 2.35, 1.2], {power: 6}), side = lamp(world, [-1.6, 1.5, 1.6], {colour: '#ffb070', power: 1.2, shadow: false}), moon = lamp(world, [.6, 1.9, 1.7], {colour: '#86a4ff', power: 0, shadow: false});
  const tv = new T.Mesh(new T.BoxGeometry(1.1, .64, .01), new T.MeshStandardMaterial({color: '#07080c', roughness: .25})); world.add(tv);      // the TV screen without power
  const mani = makeActor(T, 'mani', 1.72), amma = makeActor(T, 'amma', 1.55); world.add(mani, amma);
  return (t, tf) => {
    const flick = t > OFF - .35 && t < OFF ? (Math.sin(t * 90) > 0 ? 1 : .25) : 1, on = t < OFF ? flick : 0; main.intensity = 6 * on; side.intensity = 1.2 * on; moon.intensity = 1.6 * (1 - on); tv.position.set(-.05, t < OFF ? -50 : 1.115, -1.8);
    const s = Math.sin, talk = (a, b) => tf > a && tf < b ? .15 + .75 * Math.abs(s(tf * 11) * s(tf * 3.7)) : 0, blink = (k) => ((tf + k) % 2.3) < .1 ? 1 : 0, sad = ss(3.9, 4.6, tf), dark = tf > OFF + .12;
    mani.position.set(MX, FLOOR, Z); mani.draw(rest({yaw: .35, talk: talk(.3, 1.9), blink: blink(.4), tilt: .05 * s(tf * 2.4) + .08 * sad, nod: 45 * sad, dy: 25 * sad, wL: [mix(-250, -330, sad), mix(-960, -800, sad) + 18 * s(tf * 5) * (1 - sad)], gL: 'grip', bendL: 1, wR: [mix(260, 430, ss(2, 2.4, tf)), mix(-900, -730, ss(2, 2.4, tf))], gR: 'open',
      face: dark ? {eyes: 'wide', up: 55, brow: -.8, mouth: 'o', px: 1.2} : sad > .3 ? {brow: -1, mouth: 'frown', px: .3, py: 1.3} : {brow: -.7, mouth: 'smile', px: 1.3, py: -.1}}), tf);
    const scold = ss(2.3, 2.6, tf) * (1 - ss(4.1, 4.5, tf)), grin = ss(5.5, 5.8, tf);
    amma.position.set(AX, FLOOR, Z + .05); amma.draw(rest({yaw: -.35, talk: talk(2.5, 4.1), blink: blink(1.5), tilt: -.05 * scold + .03 * s(tf * 2) - .06 * grin, wR: [300, -780], gR: 'fist', bendR: -1, wL: [mix(-430, -470, scold), mix(-740, -1240 + 60 * s(tf * 12), scold)], gL: scold > .5 ? 'point' : 'rest', bendL: scold > .5 ? -1 : 1,
      face: dark ? (grin > .3 ? {eyes: 'half', brow: .3, mouth: 'smirk', px: -1.3} : {eyes: 'open', up: 25, mouth: 'flat', px: -.2, py: -1.2}) : scold > .4 ? {brow: .8, mouth: 'flat', px: -1.3} : {brow: .1, mouth: 'flat', px: -1.2}}), tf);
    hold(plate.group, mani, 'handL', 0, -.05);
  };
}
const MID = (MX + AX) / 2;
export const camera = (t) => t < C1 ? [MID - .04, 1.45, Z + 4.4 - .2 * ss(0, C1, t), MID - .04, 1.4, Z, 39] : t < C2 ? [AX + .1, 1.48, Z + 2.35 - .15 * ss(C1, C2, t), AX + .1, 1.34, Z, 39] : [MID - .04, 1.48, Z + 4.1 - .35 * ss(C2, 7, t), MID - .04, 1.36, Z, 39];
export const clip = (t) => camera(t)[2] - Z - .8;                                            // the camera stands outside: wall and plant in front of them are not drawn
export const focus = (t) => t < C1 ? [MX, 1.3, Z] : t < C2 ? [AX, 1.2, Z] : [MID, 1.3, Z], blur = (t) => t < C1 ? .35 : t < C2 ? .9 : .45;
const top = (x, h) => () => [x, h, Z];
export const says = [{from: .25, to: 2.1, text: 'అమ్మా, టిఫిన్ ఏంటి?', at: top(MX, 2.0)}, {from: 2.45, to: 4.25, text: 'ముందు కరెంట్ బిల్లు కట్టు!', at: top(AX, 1.86)}, {from: 5.35, to: 6.8, text: 'అయ్యో! కట్టలేదు...', at: top(MX, 2.0)}];
export const sounds = [[0, 'tune_quiet', .14, 0, 4.7], [.25, 'pop', .3, -.3], [2.45, 'pop', .3, .3], [4.75, 'static', .3, 0, .3], [OFF, 'click', .9], [OFF + .05, 'fall', .25, 0, .5], [5.35, 'pop', .3, -.3], [6.2, 'wrong', .3]];
