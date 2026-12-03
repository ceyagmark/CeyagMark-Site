// Ranpol: all content and prices live here. Prices are SAMPLE prices for a concept demo.
window.RANPOL = {
  brand: "RANPOL",
  wa: "94770000000", // DEMO number, not real
  price: 420, // LKR per 330 ml bottle (sample)
  crateSize: 6,
  flavours: [
    { id: "orig", name: "Original", word: "ORIGINAL", short: "King coconut", bg: "#F6B73C", deep: "#E39A1A", liquid: "#F0A92E", accent: "#B5560F", blurb: "Straight king coconut water, bottled with a light sparkle.",
      nutri: { kcal: 31, sugar: 3.6, note: "Sample values per 100 ml" },
      fruit: [ // x,y centre in the 1440x900 frame, w px, rotation deg, depth (parallax factor), z: back|front, blur px
        { n: 1, x: 250, y: 250, w: 250, r: -14, d: 0.45, z: "back" },
        { n: 2, x: 1190, y: 300, w: 270, r: 12, d: 0.55, z: "back" },
        { n: 3, x: 1100, y: 690, w: 190, r: -18, d: 0.5, z: "front" },
        { n: 1, x: -50, y: 1010, w: 430, r: 20, d: 0.8, z: "front", blur: 9 },
        { n: 2, x: 1370, y: 110, w: 480, r: -30, d: 0.8, z: "front", blur: 9 } ] },
    { id: "lime", name: "Lime & Ginger", word: "LIME", short: "Lime and ginger", bg: "#B6D436", deep: "#8FB420", liquid: "#C5DE3C", accent: "#3E6B0E", blurb: "King coconut water, fresh lime and a warm ginger bite.",
      nutri: { kcal: 34, sugar: 4.0, note: "Sample values per 100 ml" },
      fruit: [
        { n: 1, x: 230, y: 300, w: 260, r: -12, d: 0.45, z: "back" },
        { n: 2, x: 1200, y: 260, w: 250, r: 14, d: 0.55, z: "back" },
        { n: 3, x: 1130, y: 700, w: 200, r: -20, d: 0.5, z: "front" },
        { n: 1, x: -50, y: 1010, w: 430, r: 18, d: 0.8, z: "front", blur: 9 },
        { n: 2, x: 1380, y: 90, w: 470, r: -26, d: 0.8, z: "front", blur: 9 } ] },
    { id: "passion", name: "Passion Fruit", word: "PASSION", short: "Passion fruit", bg: "#E8517A", deep: "#CC3560", liquid: "#F29A3C", accent: "#7A1038", blurb: "Tart passion fruit pulp over cool king coconut water.",
      nutri: { kcal: 36, sugar: 4.8, note: "Sample values per 100 ml" },
      fruit: [
        { n: 1, x: 240, y: 270, w: 250, r: -10, d: 0.45, z: "back" },
        { n: 2, x: 1200, y: 320, w: 260, r: 16, d: 0.55, z: "back" },
        { n: 3, x: 1110, y: 700, w: 200, r: -16, d: 0.5, z: "front" },
        { n: 1, x: -50, y: 1010, w: 430, r: 22, d: 0.8, z: "front", blur: 9 },
        { n: 2, x: 1370, y: 100, w: 470, r: -28, d: 0.8, z: "front", blur: 9 } ] },
    { id: "cinnamon", name: "Cinnamon & Honey", word: "HONEY", short: "Cinnamon and honey", bg: "#CF7A33", deep: "#B2601F", liquid: "#D9822F", accent: "#5C2A08", blurb: "Ceylon cinnamon and a spoon of wild honey, gently sparkling.",
      nutri: { kcal: 38, sugar: 5.4, note: "Sample values per 100 ml" },
      fruit: [
        { n: 1, x: 230, y: 280, w: 260, r: -16, d: 0.45, z: "back" },
        { n: 2, x: 1210, y: 290, w: 260, r: 12, d: 0.55, z: "back" },
        { n: 3, x: 1120, y: 700, w: 200, r: -14, d: 0.5, z: "front" },
        { n: 1, x: -50, y: 1010, w: 430, r: 18, d: 0.8, z: "front", blur: 9 },
        { n: 2, x: 1380, y: 100, w: 470, r: -24, d: 0.8, z: "front", blur: 9 } ] }
  ],
  // "What's inside" labels (Lime and Ginger bottle). t = scroll progress window, x/y % of the frame they point at.
  inside: [ // lx/ly = where the line ends; side l puts the text to the left of that point, side r to the right. p = portrait override.
    { t: [0.84, 1], px: 0.50, py: 0.40, lx: 0.32, ly: 0.30, side: "l", title: "King coconut water", note: "62%, pressed the same morning", p: { px: 0.50, py: 0.45, lx: 0.34, ly: 0.30 } },
    { t: [0.87, 1], px: 0.62, py: 0.88, lx: 0.72, ly: 0.40, side: "r", title: "Fresh lime", note: "Juice and a little zest", p: { px: 0.78, py: 0.76, lx: 0.66, ly: 0.40 } },
    { t: [0.90, 1], px: 0.29, py: 0.87, lx: 0.24, ly: 0.66, side: "l", title: "Ginger root", note: "Warm, never hot", p: { px: 0.14, py: 0.80, lx: 0.38, ly: 0.67, above: true } },
    { t: [0.93, 1], px: 0.51, py: 0.58, lx: 0.34, ly: 0.50, side: "l", title: "Cane sugar, 4 g", note: "Per 100 ml. Sample values.", p: { px: 0.42, py: 0.64, lx: 0.30, ly: 0.50, side: "l" } }
  ]
};
