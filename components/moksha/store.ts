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
  // the line under the title (on phones, split in two), and the line at the very end, a link
  intro: ['There is my dog.', 'And then everything else.'],
  outro: { text: 'Back to the dog.', href: '/gallery' },
  // the big 3D words after the projects, linking to the writing page
  // a square block: four lines measured in the MOON GET! face to within 4% of each other's width
  // (the double space widens "as he" to match), and as tall (3 line gaps + a cap height) as wide
  writing: { text: 'words\ntyped\nas  he\ndozed', href: '/writing/', label: 'Writing: words typed as he dozed' },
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
  // glass paw prints, a trail where the small diamonds used to be; tilt alternates left/right
  // steps. Each one, clicked, scrolls to `to` (a section offset): the first five to the
  // projects, the last, at the very bottom, back up to the title.
  paws: [
    { x: 2, offset: 1.1, pos: new Vector3(), scale: 1, factor: 2.1, tilt: -0.35 },
    { x: -5, offset: 2, pos: new Vector3(), scale: 1, factor: 2.5, tilt: 0.35 },
    { x: 0, offset: 3.2, pos: new Vector3(), scale: 1, factor: 1.75, tilt: -0.35 },
    { x: 0, offset: 4, pos: new Vector3(), scale: 1, factor: 2.5, tilt: 0.35 },
    { x: 2, offset: 5.5, pos: new Vector3(), scale: 1.25, factor: 0.85, tilt: -0.35 },
    { x: 0, offset: 8, pos: new Vector3(), scale: 1.4, factor: 6, tilt: 0 },
  ].map((paw, index, all) => {
    const project = index < all.length - 1 ? PROJECTS[index] : undefined;
    return project
      ? { ...paw, to: index + 1, label: `Go to ${project.name}` }
      : { ...paw, to: 0, label: 'Back to the top' };
  }),
  // scrollTop of the hero's scroll area, in CSS pixels; written by the scroll handler
  top: { current: 0 },
};

export default state;
