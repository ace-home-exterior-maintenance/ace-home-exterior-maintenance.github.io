// daisyUI ships no types for its theme plugin entry point.
declare module 'daisyui/theme' {
  const theme: (options: Readonly<Record<string, string | boolean>>) => unknown;
  export default theme;
}
