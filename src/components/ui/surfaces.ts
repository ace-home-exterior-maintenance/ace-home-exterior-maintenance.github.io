/** The page's surfaces: cream `base`, `sage` (`bg-base-200`), brand-green `primary` and dark-green `neutral`. */
export type Surface = 'base' | 'sage' | 'primary' | 'neutral';

interface SurfaceClasses {
  /** Background and text color; dark surfaces add `focus-ring-highlight` so focus stays visible. */
  fill: string;
  /** Secondary text, such as an intro or lead. */
  muted: string;
  /** Small labels, such as an eyebrow. */
  accent: string;
}

/** One map for surface colors, so every component switches text colors on green the same way. */
export const surfaces: Record<Surface, SurfaceClasses> = {
  base: { fill: '', muted: 'text-muted', accent: 'text-gold' },
  sage: { fill: 'bg-base-200', muted: 'text-muted', accent: 'text-gold' },
  primary: {
    fill: 'bg-primary text-primary-content focus-ring-highlight',
    muted: 'text-neutral-content',
    accent: 'text-highlight',
  },
  neutral: {
    fill: 'bg-neutral text-neutral-content focus-ring-highlight',
    muted: 'text-neutral-content',
    accent: 'text-highlight',
  },
};
