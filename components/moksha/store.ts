/**
 * Content and shared scroll state for the Moksha hero. Projects come from content/projects.ts.
 * Ported from pmndrs/examples "moksha" (8cbb7f6). Edit the copy, images and colours here.
 */
import { Vector3 } from 'three';
import { PROJECTS } from '../../content/projects';

export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const ASSETS = '/moksha';

const state = {
  sections: 9,
  pages: 8,
  zoom: 75,
  title: 'DOYEON',
  intro: ['It was the year 2076.', 'The substance had arrived.'],
  outro: 'Culture is not your friend.',
  // the big 3D words after the projects, linking to the writing page
  writing: { text: 'read\nmy\nwriting', href: '/writing/', label: 'Read my writing' },
  font: `${ASSETS}/moonget-heavy.typeface.json`,
  diamond: `${ASSETS}/diamond.glb`,
  // one section per project (content/projects.ts), with the original's parallax speeds
  paragraphs: PROJECTS.map((project, index) => ({
    ...project,
    offset: index + 1,
    factor: [1.75, 2.0, 2.25, 2.0, 1.75][index % 5],
  })),
  stripes: [
    { offset: 0, color: '#000', height: 13 },
    { offset: 6.3, color: '#000', height: 20 },
  ],
  diamonds: [
    // only the big one over the title
    { x: 0, offset: 0.15, pos: new Vector3(), scale: 14, factor: 4 },
  ],
  // glass paw prints, a trail where the small diamonds used to be; tilt alternates left/right steps
  paws: [
    { x: 2, offset: 1.1, pos: new Vector3(), scale: 1, factor: 2.1, tilt: -0.35 },
    { x: -5, offset: 2, pos: new Vector3(), scale: 1, factor: 2.5, tilt: 0.35 },
    { x: 0, offset: 3.2, pos: new Vector3(), scale: 1, factor: 1.75, tilt: -0.35 },
    { x: 0, offset: 4, pos: new Vector3(), scale: 1, factor: 2.5, tilt: 0.35 },
    { x: 2, offset: 5.5, pos: new Vector3(), scale: 1.25, factor: 0.85, tilt: -0.35 },
    // the last print, at the very bottom, scrolls back up to the title when clicked
    { x: 0, offset: 8, pos: new Vector3(), scale: 1.4, factor: 6, tilt: 0 },
  ],
  // scrollTop of the hero's scroll area, in CSS pixels; written by the scroll handler
  top: { current: 0 },
};

export default state;
