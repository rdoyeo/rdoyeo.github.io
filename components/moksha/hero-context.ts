import { createContext, useContext, type RefObject } from 'react';

export type Hero = {
  /**
   * HTML labels are portaled into a sticky layer inside the scroll area, above it, so their
   * links can be clicked while wheel and touch scrolling still reach the scroll area.
   */
  overlay: RefObject<HTMLDivElement>;
  /** smoothly scroll the hero to a section offset (0 is the first project, 1 the second …) */
  scrollToOffset: (offset: number) => void;
};

export const HeroContext = createContext<Hero | null>(null);

export function useHero() {
  return useContext(HeroContext);
}

export function useOverlay() {
  return useHero()?.overlay;
}
