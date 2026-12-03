// Your projects, one record each. Each becomes a section of the home page hero, in order.

export type Project = {
  name: string;
  status: string;                       // e.g. 'Open source', 'Closed source'
  date: string;
  tagline: string;
  /** the description can hold one inline link: [before, link text, after] */
  desc: [string, string, string];
  descLink?: string;
  stack: string;
  /** the section's photo (in /public) and its width / height */
  image: string;
  aspect: number;
  /** Visit Site (solid) and GitHub (outlined) buttons; null hides one */
  link: string | null;
  github: string | null;
};

const DESC: [string, string, string] = [
  '[A short paragraph about the problem and what you built. Part of ',
  '[a related link]',
  ', and what came of it.]',
];

// placeholder photos from the moksha example; swap for screenshots of each project
export const PROJECTS: Project[] = [
  {
    name: 'Koala', status: 'Open source', date: 'Nov 2026', tagline: '[One-line summary of what it is.]', desc: DESC,
    stack: '[typescript, react, postgres]', image: '/moksha/photo-1515036551567-bf1198cccc35.jpeg', aspect: 1.51,
    link: 'gbksiphonic.com', github: 'https://github.com/rdoyeo',
  },
  {
    name: 'CAD 3D Reconstruction', status: 'Open source', date: 'Nov 2026', tagline: '[One-line summary of what it is.]', desc: DESC,
    stack: '[typescript, react, postgres]', image: '/moksha/photo-1519608487953-e999c86e7455.jpeg', aspect: 1.5,
    link: 'gbksiphonic.com', github: 'https://github.com/rdoyeo',
  },
  {
    name: 'AquaPilot', status: 'Closed source', date: 'June 2025', tagline: '[One-line summary of what it is.]', desc: DESC,
    stack: '[typescript, react, postgres]', image: '/moksha/ph1.jpg', aspect: 1.5037,
    link: 'gbksiphonic.com', github: 'https://github.com/rdoyeo',
  },
  {
    name: 'Toxicity Detector', status: 'Open source', date: 'Dec 2025', tagline: '[One-line summary of what it is.]', desc: DESC,
    stack: '[typescript, react, postgres]', image: '/moksha/ph3.jpg', aspect: 0.665,
    link: 'gbksiphonic.com', github: 'https://github.com/rdoyeo',
  },
  {
    name: 'GreenRush', status: 'Open source', date: 'Dec 2023', tagline: '[One-line summary of what it is.]', desc: DESC,
    stack: '[typescript, react, postgres]', image: '/moksha/photo-1533577116850-9cc66cad8a9b.jpeg', aspect: 1.55,
    link: 'gbksiphonic.com', github: 'https://github.com/rdoyeo',
  },
];
