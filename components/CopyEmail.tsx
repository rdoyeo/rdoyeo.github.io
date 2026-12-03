'use client';

/**
 * A button that copies contact.email to the clipboard and says so for a moment ("Copied").
 * The Clipboard API only exists on https / localhost and can be blocked in embedded previews, so
 * it falls back to copying a hidden selection; if even that fails, the button shows the address.
 */

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { contact } from '@/content/contact';

/** the pre-Clipboard-API way: select the text in a hidden field and run the copy command */
function copyBySelection(text: string): boolean {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* unsupported */ }
  field.remove();
  return ok;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* blocked: try the fallback */ }
  return copyBySelection(text);
}

export default function CopyEmail({ children, copied = 'Copied', className, onCopied }: {
  children: ReactNode;
  /** shown in place of `children` once copied */
  copied?: ReactNode;
  className?: string;
  onCopied?: () => void;
}) {
  // 'copied', or 'failed' (shows the address to copy by hand)
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    const ok = await copyText(contact.email);
    setState(ok ? 'copied' : 'failed');
    if (ok) onCopied?.();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), ok ? 2000 : 6000);
  }

  return (
    <button type="button" onClick={copy} title={`Copy ${contact.email}`} className={className}>
      {state === 'copied' ? copied : state === 'failed' ? <span className="normal-case select-all">{contact.email}</span> : children}
      {/* announced to screen readers; the visible label changes too */}
      <span role="status" className="sr-only">
        {state === 'copied' ? `Copied ${contact.email}` : state === 'failed' ? `Couldn't copy. The address is ${contact.email}` : ''}
      </span>
    </button>
  );
}
