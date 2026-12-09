// Your projects, one record each. Each becomes a section of the home page hero, in order.

export type Project = {
	name: string;
	status: string;                       // e.g. 'Open source', 'Closed source'
	date: string;
	tagline: string;
	/** the description can hold one inline link: [before, link text, after]; without descLink it's plain text */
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

// placeholder photos from the moksha example; swap for screenshots of each project
export const PROJECTS: Project[] = [
	{
		name: 'AquaPilot', status: 'Closed source', date: 'June 2025',
		tagline: 'A 3D CAD app for designing building piping and drainage systems.',
		desc: [
			'Built at ',
			'GBK',
			' as a full-stack app with interactive 3D piping models, a real-time hydraulic engine for pipe sizing, pressure and flow velocity, and engineering document exports. It cut design time from 30 minutes to 5 and has produced 5,000+ designs across 4 organizations.',
		],
		descLink: 'gbksiphonic.com',
		stack: 'Next.js, TypeScript, Go, PostgreSQL, Supabase', image: '/projects/aquapilot.png', aspect: 1.7529,
		link: 'gbksiphonic.com', github: null,
	},
	{
		name: 'Vakum: Obsidian Plugin', status: 'Open source', date: 'Dec 2026',
		tagline: 'Frictionless second brain companion',
		desc: [
			'',
			'',
			'',
		],
		stack: 'TypeScript', image: '/moksha/photo-1519608487953-e999c86e7455.jpeg', aspect: 1.5,
		link: 'https://rdoyeo.github.io/vakum', github: 'https://github.com/rdoyeo/vakum',
	},
	{
		name: 'Monocular 3D Wireframe Reconstruction', status: 'Open source', date: 'Nov 2026',
		tagline: 'Recovering 3D wireframes from a single isometric engineering drawing.',
		desc: [
			'A geometry-driven pipeline that finds lines with Hough transforms, classifies them by axis and detects junctions as a graph, then rebuilds the model in space by BFS. Results are checked through reprojection and loop-closure analysis, with constrained least squares explored to resolve depth ambiguities.',
			'',
			'',
		],
		stack: 'Python, OpenCV, NumPy', image: '/projects/wireframe.png', aspect: 0.9776,
		link: 'https://rdoyeo.github.io/wireframe-viewer/', github: 'https://github.com/rdoyeo/3D-reconstruction',
	},
	{
		name: 'GreenRush', status: 'Open source', date: 'Dec 2023',
		tagline: 'A game that teaches South Korean recycling rules.',
		desc: [
			'An interactive education game that turns recycling guidelines into play. It has reached 1,000+ students and residents.',
			'',
			'',
		],
		stack: 'TypeScript, React, Kaboom.js', image: '/projects/greenrush.png', aspect: 1.5038,
		link: 'https://yangkwa.github.io/GreenRush', github: 'https://github.com/rdoyeo/GreenRush',
	},
	{
		name: 'Private Cloud Infrastructure', status: 'Self-hosted', date: '[date]',
		tagline: 'A private cloud and VPN serving users on three continents.',
		desc: [
			'Engineered and administered a private VPN providing secure remote access to virtual machines, network-wide ad blocking and media servers.',
			'',
			'',
		],
		stack: 'Linux, Docker, Kubernetes, VPN', image: '/moksha/ph1.jpg', aspect: 1.5037,
		link: null, github: null,
	},
	{
		name: 'Koala', status: 'Open source', date: '[date]',
		tagline: 'A sudoku alarm app for heavy sleepers.',
		desc: [
			'An alarm that won\'t stop ringing until you solve a sudoku puzzle, so by the time it goes quiet you\'re actually awake.',
			'',
			'',
		],
		stack: 'React Native, Expo, TypeScript', image: '/moksha/ph3.jpg', aspect: 0.665,
		link: 'https://rdoyeo.github.io/koala', github: 'https://github.com/rdoyeo/koala',
	},
	{
		name: 'Honor Society Service Hour Tracker', status: 'Internal tool', date: '[date]',
		tagline: 'Automated service-hour logging for an honor society.',
		desc: [
			'Automated how service hours are recorded and verified, cutting weekly admin work from 7 hours to 30 minutes.',
			'',
			'',
		],
		stack: 'Google Apps Script, Google Sheets', image: '/moksha/photo-1533577116850-9cc66cad8a9b.jpeg', aspect: 1.55,
		link: null, github: null,
	},
];
