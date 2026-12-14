import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function EditorialGuide() {
  const [expanded, setExpanded] = useState(false);

  const specs = [
    {
      label: 'Pacing:',
      value: (
        <>
          <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">238</strong> WPM Read ·{' '}
          <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">135–165</strong> WPM Speak
        </>
      ),
      detail:
        'Silent reading averages 238 WPM; spoken camera and podcast delivery typically runs 135–165 WPM. Toggle [Brackets] under Skip to strip stage cues from your runtime.',
    },
    {
      label: 'Pages:',
      value: (
        <>
          <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">250w</strong> Novel ·{' '}
          <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">300w</strong> Academic ·{' '}
          <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">500w</strong> Report
        </>
      ),
      detail:
        'Switch standards directly in the sidebar for paperback manuscripts (250w), double-spaced college papers (300w), or single-spaced reports (500w).',
    },
    {
      label: 'Snapshots:',
      value: (
        <>
          <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">Real-time</strong> net word &amp; billing diff
        </>
      ),
      detail:
        'Lock a baseline before starting an edit or client assignment to track exact net words added and live earnings delta.',
    },
    {
      label: 'Privacy:',
      value: (
        <>
          <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">0 KB</strong> uploaded · LocalStorage auto-save
        </>
      ),
      detail:
        'Every metric runs deterministically inside your browser tab. Drafts, rates, and snapshots never leave your device.',
    },
  ];

  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="mt-12 scroll-mt-20 border-t border-[#DDE3EA] pt-8 dark:border-[#2C3642]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="methodology-heading"
          className="text-base font-semibold tracking-tight text-[#1F2933] dark:text-[#E6ECF2]"
        >
          Standards &amp; Privacy
        </h2>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DDE3EA] bg-[#FBFCFD] px-3 py-1 text-xs font-medium text-[#5A6774] transition-colors hover:border-[#3B6B8C]/40 hover:text-[#1F2933] dark:border-[#2C3642] dark:bg-[#1C232B] dark:text-[#93A1B0] dark:hover:border-[#6DA3C7]/40 dark:hover:text-[#E6ECF2]"
        >
          <span>{expanded ? 'Hide details' : 'Methodology details'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* High-Signal 4-Item Micro-Spec Strip */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {specs.map((spec) => (
          <div
            key={spec.label}
            className="rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] px-4 py-3 text-xs tabular-nums dark:border-[#2C3642] dark:bg-[#1C232B]"
          >
            <span className="font-medium text-[#5A6774] dark:text-[#93A1B0]">{spec.label} </span>
            <span className="text-[#5A6774] dark:text-[#93A1B0]">{spec.value}</span>
          </div>
        ))}
      </div>

      {/* Collapsible Details Accordion (Collapsed by Default) */}
      {expanded && (
        <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] p-5 md:grid-cols-2 dark:border-[#2C3642] dark:bg-[#1C232B]">
          {specs.map((spec) => (
            <div key={spec.label}>
              <div className="text-xs font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                {spec.label.replace(':', '')}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#5A6774] dark:text-[#93A1B0]">
                {spec.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
