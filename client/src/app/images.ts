// Curated real photography (Unsplash CDN). Every usage should sit on a maroon/dark
// fallback background so a failed image degrades to a warm solid colour, never a broken icon.

const U = (id: string, w = 1200, q = 78) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;

export const IMAGES = {
  // Hero / atmosphere
  heroFeast: U('1414235077428-338989a2e8c0', 1920, 75),        // laid dining table, warm
  interior: U('1517248135467-4c7edcad34c4', 1400),             // restaurant interior
  interiorMoody: U('1552566626-52f8b828add9', 1400),           // moody dining room
  chefPlating: U('1556910103-1c02745aae4d', 1200),             // kitchen / plating
  spiceMarket: U('1596040033229-a9821ebd058d', 1200),          // spices

  // Dishes
  biryani: U('1563379091339-03b21ab4a4f8', 900),               // biryani
  butterChicken: U('1588166524941-3bf61a9c41db', 900),         // curry bowl
  thali: U('1631452180519-c014fe946bc7', 900),                 // thali platter
  paneer: U('1596797038530-2c107229654b', 900),                // paneer tikka
  dosa: U('1630383249896-424e482df921', 900),                  // south indian
  tandoori: U('1599487488170-d11ec9c172f0', 900),              // tandoori
  dessert: U('1601303516361-e4a5e1a67f0d', 900),               // dessert
  drinks: U('1544145945-f90425340c7e', 900),                   // beverage

  // Banquet / events
  banquetGrand: U('1519225421980-715cb0215aed', 1400),         // wedding hall
  banquetTable: U('1464366400600-7168b8af9bc3', 1400),         // event table setting
  celebration: U('1530103862676-de8c9debad1d', 1200),          // celebration

  // Misc
  wood: U('1600891964599-f61ba0e24092', 900),                  // dark plated food
  dinnerParty: U('1519671482749-fd09be7ccebf', 1200),          // people dining
};

export const FALLBACK_MAROON = '#3D0608';
export const FALLBACK_DARK = '#1C1C1C';
