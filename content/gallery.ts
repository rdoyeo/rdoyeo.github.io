/**
 * The gallery: your artwork and pictures of your dog.
 *
 * To post something, put the image in public/gallery/art/ or public/gallery/dog/ and add a
 * record to the matching list below, newest first. width and height are the image's real
 * pixel size (they keep the layout steady while it loads); title, date and caption are optional.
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

export type GallerySection = { id: string; title: string; empty: string; items: GalleryItem[] };

export const GALLERY: GallerySection[] = [
  {
    id: 'art',
    title: 'Artwork',
    empty: 'Artwork coming soon.',
    items: [],
  },
  {
    id: 'dog',
    title: 'My dog',
    empty: 'Dog pictures coming soon.',
    items: [
      { src: '/gallery/dog/dog-ascii.png', alt: 'My dog, drawn in ASCII characters', width: 1024, height: 1024, title: 'In ASCII' },
    ],
  },
];
