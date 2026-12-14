import { ReactNode, useEffect, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTipProps {
  text: string;
  label?: string;
  align?: 'left' | 'right';
  children?: ReactNode;
}

export function InfoTip({ text, label = 'More info', align = 'left', children }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center justify-center rounded-full text-[#5A6774] transition-colors hover:text-[#3B6B8C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6B8C] dark:text-[#93A1B0] dark:hover:text-[#6DA3C7]"
      >
        {children ?? <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>

      {open && (
        <span
          role="tooltip"
          className={`absolute top-full z-30 mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-lg border border-[#DDE3EA] bg-[#FBFCFD] px-3 py-2 text-xs font-normal leading-relaxed text-[#1F2933] shadow-md dark:border-[#2C3642] dark:bg-[#1C232B] dark:text-[#E6ECF2] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {text}
        </span>
      )}
    </span>
  );
}
