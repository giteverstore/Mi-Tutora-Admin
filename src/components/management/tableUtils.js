export function getResponsiveDisplay(hideBelow) {
  if (!hideBelow) return undefined;
  return { xs: 'none', [hideBelow]: 'table-cell' };
}
