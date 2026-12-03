import type { ReactNode } from 'react';
import MoonTitle from './MoonTitle';
import PawLogo from './PawLogo';

/**
 * A page's heading in the hero theme: the spinning glass paw, the title in the project titles'
 * face at about their size (they're ~3% of the viewport wide), and whatever sits under it.
 */
export default function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-5">
      <h1 className="m-0 flex items-center gap-[0.4em] text-[clamp(40px,3.2cqw,72px)] leading-none font-bold text-[var(--red)]">
        {/* decorative: the heading's text names the page */}
        <span aria-hidden="true" className="flex-none">
          <PawLogo dark className="size-[1.6em]" />
        </span>
        <MoonTitle text={title} />
      </h1>
      {children}
    </header>
  );
}
