/**
 * The gallery: pictures of your dog, shown in one parallax scroll.
 *
 * To post something, put the image in public/gallery/dog/ and add a record below, newest
 * first. width and height are the image's real pixel size; title, date and caption are optional
 * notes for yourself. The gallery repeats the list as needed to fill its columns, so a few
 * pictures are enough.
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
  { src: '/gallery/dog/bone.jpg', alt: 'My dog, a white poodle, biting a big bone someone is holding out', width: 1125, height: 2000 },
  { src: '/gallery/dog/splash.jpg', alt: 'My dog in a blue paddling pool, eyes shut against a splash of water', width: 1324, height: 1752 },
  { src: '/gallery/dog/dog-ascii.png', alt: 'My dog, drawn in ASCII characters', width: 1024, height: 1024, title: 'In ASCII' },
];
