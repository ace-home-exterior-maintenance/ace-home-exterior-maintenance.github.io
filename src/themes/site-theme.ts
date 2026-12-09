/**
 * The site's only daisyUI theme. Colors come from the approved Ace mock-up; the
 * gold text color is darkened from #8A6A1F to #84661E so it passes WCAG AA on
 * the sage surface as well as the cream base.
 *
 * The `--color-ace-*` tokens back the extra Tailwind colors `muted`, `gold` and
 * `highlight` registered in `src/styles/global.css`.
 *
 * The radius, border and depth variables shape every daisyUI component the `ui`
 * library wraps. They match the launched hand-built markup: 1rem cards
 * (`--radius-box`), 0.625rem buttons, inputs and badges (`--radius-field`,
 * `--radius-selector`), 1px borders, and no gradient, shadow or grain
 * (`--depth` and `--noise` at 0), so adopting a component keeps the flat look.
 */
const aceTheme = {
  name: 'ace',
  default: true,
  prefersdark: false,
  'color-scheme': 'light',
  '--color-base-100': '#FBF8EF',
  '--color-base-200': '#EEF2EA',
  '--color-base-300': '#DDE4D6',
  '--color-base-content': '#1B1F1C',
  '--color-primary': '#2A5A36',
  '--color-primary-content': '#FFFFFF',
  '--color-secondary': '#173A23',
  '--color-secondary-content': '#EFE9D8',
  '--color-accent': '#C9A24A',
  '--color-accent-content': '#1B1F1C',
  '--color-neutral': '#173A23',
  '--color-neutral-content': '#EFE9D8',
  '--color-info': '#1F5F8B',
  '--color-info-content': '#FFFFFF',
  '--color-success': '#2A5A36',
  '--color-success-content': '#FFFFFF',
  '--color-warning': '#C9A24A',
  '--color-warning-content': '#1B1F1C',
  '--color-error': '#A3302A',
  '--color-error-content': '#FFFFFF',
  '--color-ace-muted': '#4A5A4F',
  '--color-ace-gold': '#84661E',
  '--color-ace-highlight': '#F3D98A',
  '--radius-selector': '0.625rem',
  '--radius-field': '0.625rem',
  '--radius-box': '1rem',
  '--size-selector': '0.25rem',
  '--size-field': '0.25rem',
  '--border': '1px',
  '--depth': '0',
  '--noise': '0',
} as const;

export const siteThemes = [aceTheme] as const;

export const themeColor = aceTheme['--color-base-100'];
