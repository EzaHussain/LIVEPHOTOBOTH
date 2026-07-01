export interface Theme {
  id: string;
  name: string;
  class: string;
  colorName: string;
  primaryColor: string; // hex
  accentColor: string; // hex
}

export const THEMES: Theme[] = [
  {
    id: "blush",
    name: "Blush",
    class: "theme-blush",
    colorName: "Light Pink, White & Black",
    primaryColor: "#FFF5F6",
    accentColor: "#111111",
  },
  {
    id: "noir",
    name: "Noir",
    class: "theme-noir",
    colorName: "Light Silver & Black",
    primaryColor: "#F4F4F5",
    accentColor: "#18181B",
  },
  {
    id: "mint",
    name: "Mint",
    class: "theme-mint",
    colorName: "Light Mint & Forest Green",
    primaryColor: "#F0FDF4",
    accentColor: "#166534",
  },
  {
    id: "sky",
    name: "Sky",
    class: "theme-sky",
    colorName: "Light Sky & Navy Blue",
    primaryColor: "#F0F9FF",
    accentColor: "#075985",
  },
  {
    id: "amber",
    name: "Amber",
    class: "theme-amber",
    colorName: "Warm Cream & Cocoa Brown",
    primaryColor: "#FEF3C7",
    accentColor: "#78350F",
  },
];

export interface Filter {
  id: string;
  name: string;
  cssFilter: string;
  description: string;
}

export const FILTERS: Filter[] = [
  {
    id: "normal",
    name: "Normal",
    cssFilter: "none",
    description: "Unfiltered feed",
  },
  {
    id: "vintage",
    name: "Vintage",
    cssFilter: "sepia(0.35) saturate(1.2) contrast(0.95) brightness(1.02)",
    description: "Classic warm film colors",
  },
  {
    id: "bw",
    name: "B&W",
    cssFilter: "grayscale(1) contrast(1.25) brightness(1.05)",
    description: "Deep contrast black and white",
  },
  {
    id: "sepia",
    name: "Sepia",
    cssFilter: "sepia(0.85) saturate(0.85) contrast(1.1) brightness(0.92)",
    description: "Antique sepia toning",
  },
  {
    id: "warm",
    name: "Warm",
    cssFilter: "sepia(0.2) saturate(1.4) hue-rotate(-12deg) brightness(1.02)",
    description: "Golden hour glow",
  },
  {
    id: "cool",
    name: "Cool",
    cssFilter: "saturate(0.85) hue-rotate(18deg) brightness(1.06) contrast(0.95)",
    description: "Chill cinematic tones",
  },
  {
    id: "film",
    name: "Film",
    cssFilter: "contrast(1.12) saturate(1.1) brightness(0.98) sepia(0.12)",
    description: "Moody emulsion film stock",
  },
  {
    id: "highcontrast",
    name: "High Contrast",
    cssFilter: "contrast(1.45) brightness(1.05) saturate(1.1)",
    description: "Bold lights and deep shadows",
  },
];
