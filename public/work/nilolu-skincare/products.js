// Nilolu (fictional). All prices are samples in LKR. No results or medical claims: texture, scent, routine, ingredients only.
export const WHATSAPP = '94703727895'; // CeyagMark number

export const PRODUCTS = {
  cleanser: { id: 'cleanser', name: 'Rice Water Gel Cleanser', size: '120 ml', price: 3250, img: '/work/nilolu-skincare/img/p-cleanser-labelled.webp',
    texture: 'Clear gel that turns to a soft milk with water', scent: 'Faint rice and green tea', how: 'Massage on damp skin for 30 seconds, rinse.' },
  serum: { id: 'serum', name: 'Blue Lily Drop Serum', size: '30 ml', price: 6450, img: '/work/nilolu-skincare/img/p-serum-labelled.webp',
    texture: 'Light golden oil-serum, sinks in quickly', scent: 'Water lily and a little cinnamon leaf', how: 'Three drops, pressed in with warm palms.' },
  gel: { id: 'gel', name: 'Gotu Kola Water Gel', size: '50 ml', price: 4900, img: '/work/nilolu-skincare/img/p-gel-labelled.webp',
    texture: 'Cool, bouncy water gel', scent: 'Fresh green leaf', how: 'A pea-sized amount, spread thin.' },
  cream: { id: 'cream', name: 'Gotu Kola Cloud Cream', size: '50 ml', price: 5200, img: '/work/nilolu-skincare/img/p-cream-labelled.webp',
    texture: 'Whipped cream that melts to a soft finish', scent: 'Green leaf and rice', how: 'A pea-sized amount, the last step at night.' },
  sun: { id: 'sun', name: 'Turmeric Daylight Fluid', size: '50 ml', price: 4200, img: '/work/nilolu-skincare/img/p-sun-labelled.webp',
    texture: 'Thin milky fluid, no white cast', scent: 'Unscented', how: 'The last step every morning, two finger lengths.' },
};

export const INGREDIENTS = [
  { id: 'lily', name: 'Blue water lily', local: 'Nil manel', what: 'The petals give the serum its soft floral scent and calm blue colour story.', in: 'Serum' },
  { id: 'gotu', name: 'Gotu kola', local: 'Gotukola', what: 'A garden leaf Sri Lankans eat as mallum. Here it brings a fresh green note to the gel and cream.', in: 'Gel, cream' },
  { id: 'turmeric', name: 'Turmeric root', local: 'Kaha', what: 'Gives the daylight fluid its pale gold tint. Used in small amounts so it never stains.', in: 'Daylight fluid' },
  { id: 'rice', name: 'Rice water', local: 'Hal wathura', what: 'The cloudy water left from washing rice. It gives the cleanser its silky, milky feel.', in: 'Cleanser, cream' },
  { id: 'cinnamon', name: 'Cinnamon leaf', local: 'Kurundu kola', what: 'A trace of the leaf oil, not the bark, warms the serum’s scent.', in: 'Serum', film: false },
];

// Build AM/PM shelves from three answers. skin: oily|dry|both, when: am|pm|both, sensitive: yes|no
export function buildRoutine({ skin, when, sensitive }) {
  const amMoist = skin === 'dry' ? 'cream' : 'gel';
  const pmMoist = skin === 'oily' ? 'gel' : 'cream';
  const am = ['cleanser', ...(sensitive === 'yes' ? [] : ['serum']), amMoist, 'sun'];
  const pm = ['cleanser', 'serum', pmMoist];
  const notes = [];
  if (sensitive === 'yes') notes.push('Sensitive: we kept the morning simple and left the serum for night only. Try a small patch on your inner arm first.');
  if (skin === 'both') notes.push('Both: the lighter gel in the morning, the cream at night.');
  return { am: when === 'pm' ? [] : am, pm: when === 'am' ? [] : pm, notes };
}

export const lkr = n => 'LKR ' + new Intl.NumberFormat('en-LK').format(n);
