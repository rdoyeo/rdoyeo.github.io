/**
 * The gallery: your artwork and pictures of your dog, shown together in one parallax scroll.
 *
 * To post something, put the image in public/gallery/ (art/ and dog/ are there to keep things
 * tidy) and add a record below, newest first. width and height are the image's real pixel size;
 * title, date and caption are optional notes for yourself. The gallery repeats the list as
 * needed to fill its columns, so a few pictures are enough.
 */

export type GalleryItem = {
  src: string;
  /** what's in the picture, for screen readers */
  alt: string;
  width: number;
  height: number;
  title?: string;
  /** e.g. 'Nov 2026' */
  date?: string;
  caption?: string;
};

export const GALLERY: GalleryItem[] = [
  { src: '/gallery/art/falling-angel.jpg', alt: 'Pen drawing on grid paper: a winged figure falling, feathers coming loose around it', width: 1541, height: 2000, title: 'Falling' },
  { src: '/gallery/dog/bone.jpg', alt: 'My dog, a white poodle, biting a big bone someone is holding out', width: 1125, height: 2000 },
  { src: '/gallery/art/fallen-angel.jpg', alt: 'Pen drawing on grid paper: a curly-haired winged figure crouched over a fallen one, staring out', width: 2000, height: 1342, title: 'Fallen' },
  { src: '/gallery/dog/splash.jpg', alt: 'My dog in a blue paddling pool, eyes shut against a splash of water', width: 1324, height: 1752 },
  { src: '/gallery/art/keyboard.jpg', alt: 'My mechanical keyboard: white and grey Mandalorian keycaps with rust-red arrow keys', width: 2000, height: 1500, title: 'Keyboard' },
  { src: '/gallery/dog/dog-ascii.png', alt: 'My dog, drawn in ASCII characters', width: 1024, height: 1024, title: 'In ASCII' },
];
