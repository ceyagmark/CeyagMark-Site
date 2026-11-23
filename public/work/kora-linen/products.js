/* Kora Linen: swappable data file. Change brand + products here, nothing else needs to move.
   index 0 of each slot is the piece worn in base.webp. Prices in LKR. */
window.KORA = {
  brand: { name: "Kora Linen", line: "Everyday tropical tailoring, Colombo", whatsapp: "94770000000", currency: "Rs" },
  slots: [
    { id: "top", label: "Top", sizes: ["XS", "S", "M", "L", "XL"], items: [
      { id: "t1", name: "Sage linen shirt", colour: "sage", price: 8900, flat: "/work/kora-linen/img/flat-t1.webp", layer: null },
      { id: "t2", name: "Terracotta batik blouse", colour: "terracotta", price: 9600, flat: "/work/kora-linen/img/flat-t2.webp", layer: "/work/kora-linen/img/v-t2.webp" },
      { id: "t3", name: "Indigo batik boxy top", colour: "indigo", price: 9400, flat: "/work/kora-linen/img/flat-t3.webp", layer: "/work/kora-linen/img/v-t3.webp" }
    ]},
    { id: "bottom", label: "Trousers", sizes: ["XS", "S", "M", "L", "XL"], items: [
      { id: "b1", name: "Cream straight linen trousers", colour: "cream", price: 9800, flat: "/work/kora-linen/img/flat-b1.webp", layer: null },
      { id: "b2", name: "Terracotta wide-leg trousers", colour: "terracotta", price: 10400, flat: "/work/kora-linen/img/flat-b2.webp", layer: "/work/kora-linen/img/v-b2.webp" },
      { id: "b3", name: "Charcoal tapered trousers", colour: "charcoal", price: 10200, flat: "/work/kora-linen/img/flat-b3.webp", layer: "/work/kora-linen/img/v-b3.webp" }
    ]},
    { id: "shoes", label: "Shoes", sizes: ["36", "37", "38", "39", "40", "41"], items: [
      { id: "s1", name: "Tan leather sandals", colour: "tan", price: 7500, flat: "/work/kora-linen/img/flat-s1.webp", layer: null },
      { id: "s2", name: "White leather sneakers", colour: "white", price: 14800, flat: "/work/kora-linen/img/flat-s2.webp", layer: "/work/kora-linen/img/v-s2.webp" },
      { id: "s3", name: "Black leather mule slides", colour: "black", price: 9900, flat: "/work/kora-linen/img/flat-s3.webp", layer: "/work/kora-linen/img/v-s3.webp" }
    ]},
    { id: "bag", label: "Bag", sizes: ["One size"], items: [
      { id: "g1", name: "Small tan shoulder bag", colour: "tan", price: 11500, flat: "/work/kora-linen/img/flat-g1.webp", layer: null },
      { id: "g2", name: "Cream canvas tote", colour: "cream", price: 8800, flat: "/work/kora-linen/img/flat-g2.webp", layer: "/work/kora-linen/img/v-g2.webp" },
      { id: "g3", name: "Terracotta leather tote", colour: "terracotta", price: 18900, flat: "/work/kora-linen/img/flat-g3.webp", layer: "/work/kora-linen/img/v-g3.webp" }
    ]}
  ],
  /* Vertical range (fraction of image height) each slot changes, used for the sweep reveal. */
  sweep: { top: [0.19, 0.52], bottom: [0.47, 0.91], shoes: [0.88, 0.97], bag: [0.18, 0.70] },
  /* Runway looks: pieces are catalogue ids; pins are [x%, y%] on the look photo, in order top, bottom, shoes, bag. */
  looks: [
    { id: "r1", name: "Sage morning", img: "/work/kora-linen/img/run-1.webp", alt: "Model in a sage linen shirt, cream trousers, tan sandals and a small tan bag", pieces: ["t1","b1","s1","g1"], pins: [[51,31],[50,62],[52,92],[38,52]] },
    { id: "r2", name: "Market day", img: "/work/kora-linen/img/run-2.webp", alt: "Model in a terracotta batik blouse, charcoal trousers, white sneakers and a cream tote", pieces: ["t2","b3","s2","g2"], pins: [[52,33],[50,64],[50,91],[37,44]] },
    { id: "r3", name: "Indigo evening", img: "/work/kora-linen/img/run-3.webp", alt: "Model in an indigo batik top, cream trousers, black slides and a terracotta tote", pieces: ["t3","b1","s3","g3"], pins: [[54,33],[52,64],[55,92],[38,45]] },
    { id: "r4", name: "Clay and sage", img: "/work/kora-linen/img/run-4.webp", alt: "Model in a sage shirt, terracotta wide-leg trousers, tan sandals and a small tan bag", pieces: ["t1","b2","s1","g1"], pins: [[51,36],[50,67],[50,91],[38,47]] },
    { id: "r5", name: "Terracotta walk", img: "/work/kora-linen/img/run-5.webp", alt: "Model in a terracotta batik blouse, cream trousers, white sneakers and a cream tote", pieces: ["t2","b1","s2","g2"], pins: [[50,31],[50,62],[50,91],[40,39]] },
    { id: "r6", name: "Night market", img: "/work/kora-linen/img/run-6.webp", alt: "Model in an indigo batik top, charcoal trousers, black slides and a small tan bag", pieces: ["t3","b3","s3","g1"], pins: [[50,34],[52,67],[50,91],[37,45]] }
  ]
};
