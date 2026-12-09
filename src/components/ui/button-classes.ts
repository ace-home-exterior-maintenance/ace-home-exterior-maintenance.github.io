/** Button colors and styles, mapped to daisyUI `btn` modifiers. */
export type ButtonVariant = 'primary' | 'accent' | 'neutral' | 'ghost' | 'link';

/** Button sizes, mapped to daisyUI `btn` size modifiers. `sm-to-md` is small, then medium from `sm` up. */
export type ButtonSize = 'sm' | 'md' | 'lg' | 'sm-to-md';

/** `square` makes an equal-sided button for a lone icon. */
export type ButtonShape = 'default' | 'square';

const variants: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  accent: 'btn-accent',
  neutral: 'btn-neutral',
  ghost: 'btn-ghost',
  link: 'btn-link',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'btn-sm',
  md: 'btn-md',
  lg: 'btn-lg',
  'sm-to-md': 'btn-sm sm:btn-md',
};

const shapes: Record<ButtonShape, string> = {
  default: '',
  square: ' btn-square',
};

/** The daisyUI classes shared by `Button`, `LinkButton` and the `Dropdown` toggle. */
export const buttonClasses = (variant: ButtonVariant, size: ButtonSize, shape: ButtonShape = 'default'): string =>
  `btn ${variants[variant]} ${sizes[size]}${shapes[shape]}`;
