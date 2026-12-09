/** Button colors and styles, mapped to daisyUI `btn` modifiers. */
export type ButtonVariant = 'primary' | 'accent' | 'neutral' | 'ghost' | 'link';

/** Button sizes, mapped to daisyUI `btn` size modifiers. */
export type ButtonSize = 'sm' | 'md' | 'lg';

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
};

/** The daisyUI classes shared by `Button` and `LinkButton`. */
export const buttonClasses = (variant: ButtonVariant, size: ButtonSize): string =>
  `btn ${variants[variant]} ${sizes[size]}`;
