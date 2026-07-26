export type Colorway = {
  id: string;
  name: string;
  hex: string;
};

export const PRODUCT_NAME = "Yeezy Slide";
export const PRODUCT_PRICE = 70;

export const COLORWAYS: Colorway[] = [
  { id: "bone", name: "Bone", hex: "#e8e6e1" },
  { id: "onyx", name: "Onyx", hex: "#4a4a4a" },
  { id: "slate", name: "Slate", hex: "#6b6d70" },
  { id: "ochre", name: "Ochre", hex: "#c98b3a" },
  { id: "clay", name: "Clay", hex: "#a15c46" },
];

export const SIZES = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
