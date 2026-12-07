/**
 * Content and shared scroll state for the Moksha hero. Projects come from content/projects.ts.
 * Ported from pmndrs/examples "moksha" (8cbb7f6). Edit the copy, images and colours here.
 */
import { Vector3 } from 'three';
import { PROJECTS } from '../../content/projects';
import { FIRST_PROJECT } from '../../lib/hero-link';

export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const ASSETS = '/moksha';

const state = {
  // one section per project and one for the footer; pages keeps a section at 7/8 of the screen
  sections: 7,
  pages: 6.25,
  zoom: 75,
  // the line at the very end, a link
  // `show` is off while the gallery is hidden (app/_gallery)
  outro: { text: 'Back to the dog.', href: '/gallery', show: false },
  font: `${ASSETS}/moonget-heavy.typeface.json`,
  diamond: `${ASSETS}/diamond.glb`,
  // one section per project (content/projects.ts), with the original's parallax speeds
  paragraphs: PROJECTS.map((project, index) => ({
    ...project,
    offset: index + FIRST_PROJECT,
    factor: [1.75, 2.0, 2.25, 2.0, 1.75, 2.0][index % 6],
  })),
  // the original's big diamond sat over the title, which is gone; none for now
  diamonds: [] as { x: number; offset: number; pos: Vector3; scale: number; factor: number }[],
  // glass paw prints, a trail where the small diamonds used to be; tilt alternates left/right
  // steps. Each one, clicked, scrolls to `to` (a section offset): its project.
  paws: [
    { x: 2, offset: 0.1, pos: new Vector3(), scale: 1, factor: 2.1, tilt: -0.35 },
    { x: -5, offset: 1, pos: new Vector3(), scale: 1, factor: 2.5, tilt: 0.35 },
    { x: 0, offset: 2.2, pos: new Vector3(), scale: 1, factor: 1.75, tilt: -0.35 },
    { x: 0, offset: 3, pos: new Vector3(), scale: 1, factor: 2.5, tilt: 0.35 },
    { x: 2, offset: 4.5, pos: new Vector3(), scale: 1.25, factor: 0.85, tilt: -0.35 },
    { x: -3, offset: 5.4, pos: new Vector3(), scale: 1, factor: 2.1, tilt: 0.35 },
  ].slice(0, PROJECTS.length).map((paw, index) => ({ ...paw, to: index + FIRST_PROJECT, label: `Go to ${PROJECTS[index].name}` })),
  // scrollTop of the hero's scroll area, in CSS pixels; written by the scroll handler
  top: { current: 0 },
};

export default state;
