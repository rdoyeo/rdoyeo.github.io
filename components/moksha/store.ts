/**
 * Content and shared scroll state for the Moksha hero. Projects come from content/projects.ts.
 * Ported from pmndrs/examples "moksha" (8cbb7f6). Edit the copy, images and colours here.
 */
import { Vector3 } from 'three';
import { PROJECTS } from '../../content/projects';

export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const ASSETS = '/moksha';

// Project n sits at section TOP + n * STEP. TOP leaves room under the menu bar; STEP spaces the
// projects so the last is still on screen when the scroll ends (at section `sections - 1`).
const TOP = 0.07;
const STEP = 1.11;
/** the scroll position (a section offset) that shows project n as the first is shown on arrival */
export const projectScroll = (n: number) => n * STEP;

// enough sections to end a little past the last project, plus one for the footer
const SECTIONS = Math.ceil(TOP + projectScroll(PROJECTS.length - 1) + 0.25) + 1;

// glass paw prints, a trail where the small diamonds used to be; tilt alternates left/right
// steps. The pattern repeats every PAWS.length projects.
const PAWS = [
  { x: 2, offset: 0.1, scale: 1, factor: 2.1, tilt: -0.35 },
  { x: -5, offset: 1, scale: 1, factor: 2.5, tilt: 0.35 },
  { x: 0, offset: 2.2, scale: 1, factor: 1.75, tilt: -0.35 },
  { x: 0, offset: 3, scale: 1, factor: 2.5, tilt: 0.35 },
  { x: 2, offset: 4.5, scale: 1.25, factor: 0.85, tilt: -0.35 },
  { x: -3, offset: 5.4, scale: 1, factor: 2.1, tilt: 0.35 },
];

const state = {
  // pages keeps a section at 7/8 of the screen
  sections: SECTIONS,
  pages: 1 + (SECTIONS - 1) * 0.875,
  zoom: 75,
  // the line at the very end, a link
  // `show` is off while the gallery is hidden (app/_gallery)
  outro: { text: 'Back to the dog.', href: '/gallery', show: false },
  // the face of the big faint project numbers
  font: `${ASSETS}/moonget-heavy.typeface.json`,
  diamond: `${ASSETS}/diamond.glb`,
  // one section per project (content/projects.ts), with the original's parallax speeds
  paragraphs: PROJECTS.map((project, index) => ({
    ...project,
    offset: TOP + index * STEP,
    factor: [1.75, 2.0, 2.25, 2.0, 1.75, 2.0][index % 6],
  })),
  // the original's big diamond sat over the title, which is gone; none for now
  diamonds: [] as { x: number; offset: number; pos: Vector3; scale: number; factor: number }[],
  // one paw print per project; each one, clicked, scrolls to `to` (a section offset): its project
  paws: PROJECTS.map((_, index) => ({
    ...PAWS[index % PAWS.length],
    pos: new Vector3(),
    offset: TOP + (PAWS[index % PAWS.length].offset + Math.floor(index / PAWS.length) * PAWS.length) * STEP,
    to: projectScroll(index),
    label: `Go to ${PROJECTS[index].name}`,
  })),
  // scrollTop of the hero's scroll area, in CSS pixels; written by the scroll handler
  top: { current: 0 },
};

export default state;
