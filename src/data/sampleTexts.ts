export interface SampleTemplate {
  id: string;
  label: string;
  description: string;
  content: string;
}

export const SAMPLE_TEMPLATES: SampleTemplate[] = [
  {
    id: 'youtube',
    label: 'YouTube Script',
    description: 'Paced script with stage cues & hooks',
    content: `[HOOK - 0:00]
Most writers spend nearly forty percent of their editing time fixing pacing issues they could have spotted before recording a single line.

[B-ROLL: Desk setup, coffee steam, clean notebook]
Here is the thing: reading silently in your head feels fast. Speaking aloud on camera takes much longer—and actually, those extra filler words sneak in right when you try to sound conversational.

[TALKING HEAD]
If you are scripting a ten-minute video essay, you really only need around 1,450 spoken words. Anything beyond 1,700 words forces you to rush your delivery, cut breathing room, or lose audience retention before the midpoint.

Try toggling "Exclude Brackets" above. Notice how all stage directions like [B-ROLL] and (pause) disappear from your live word count and speaking timer—giving you the exact spoken runtime for your teleprompter.`,
  },
  {
    id: 'freelance',
    label: 'Freelance Article',
    description: 'Client feature draft with subheadings',
    content: `# Designing Calm Workspaces for Deep Editorial Focus

Long-form writing demands sustained cognitive stamina. Yet most modern browsers surround the writer with notifications, bright pure-white glare, and cloud telemetry panels that quietly fracture attention.

Research into digital eye strain consistently points to one simple fix: soften extreme contrast. Replacing stark white backgrounds with cool porcelain paper, and substituting pure black text with deep ink slate, dramatically reduces visual fatigue during four-hour editing blocks.

## Structuring Deliverables for Client Clarity

When delivering commissioned features at $0.25 per word, precision matters. Editors expect tight openings, varied sentence rhythm, and zero verbal padding. Keeping average sentence lengths between fourteen and eighteen words preserves momentum without exhausting the reader.`,
  },
  {
    id: 'essay',
    label: 'Academic Essay',
    description: 'Double-spaced college paper draft',
    content: `Urban microclimates increasingly shape municipal infrastructure policy across temperate coastal cities. As summer peak temperatures rise, conventional asphalt roadways absorb solar radiation throughout daylight hours and release stored thermal energy well into the evening (Oke, 1982).

Recent pilot programs in Rotterdam and Melbourne demonstrate that permeable pale-stone paving combined with continuous street-canopy corridors can reduce localized ambient temperatures by up to 2.4 degrees Celsius. However, municipal budgets often prioritize immediate resurfacing over lifecycle thermal performance.

Consequently, planners must evaluate streetscape materials not merely on upfront procurement costs, but on measurable energy savings across adjacent residential blocks over a twenty-year horizon. Further empirical monitoring across varied neighborhood densities remains essential.`,
  },
];
