'use client';

import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';

/** picks the pre-rendered archive view (keyed "<lang>:<tag>") for ?lang= and ?tag=; an unknown tag shows the whole archive */
export default function ArchiveLanguage({ views, fallback }: { views: Record<string, ReactNode>; fallback: ReactNode }) {
  const params = useSearchParams();
  const lang = params.get('lang') === 'ko' ? 'ko' : 'en';
  return views[`${lang}:${params.get('tag') ?? ''}`] ?? views[`${lang}:`] ?? fallback;
}
