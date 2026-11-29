export function learningLayout(width: number) {
  const desktop = width >= 1100;
  const scale = desktop ? Math.min(1.5, Math.max(0.9, width / 1440)) : 1;
  return {
    desktop,
    scale,
    sidebar: desktop ? Math.round(width * 0.2) : 0,
    gutter: desktop ? Math.round(24 * scale) : width < 700 ? 18 : 30,
  };
}
