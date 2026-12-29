/** Screen sizes every step of the frontend rework is checked against. */
export const VIEWPORTS = [
  // Portrait
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  // Landscape
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1024, height: 768 },
  // Desktop
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
] as const;
