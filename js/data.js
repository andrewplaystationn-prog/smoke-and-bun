/* =========================================================
   SMOKE & BUN — Site data
   ---------------------------------------------------------
   All menu content and business settings live here so the
   site can be re-branded for a new client without touching
   the application logic.
   ========================================================= */

const SITE_CONFIG = {
  name: "SMOKE & BUN",
  currency: "EGP",
  deliveryFee: 35,      // flat delivery fee in EGP
  serviceRate: 0.12,    // 12% service charge
  vatRate: 0.14,        // 14% Egyptian VAT
  freeDeliveryOver: 750,

  // DEMO: leave empty so the WhatsApp widget never opens a real chat.
  // For a real client, put their number in international format,
  // digits only (e.g. "20XXXXXXXXXX"), and the button will open wa.me.
  whatsappNumber: "",
  whatsappMessage: "Hi SMOKE & BUN! I'd like to place an order.",
};

// Opening hours as minutes from midnight, indexed by day (0 = Sunday).
// A closing time above 1440 means after midnight (1560 = 2:00 AM).
const OPENING_HOURS = [
  { open: 720, close: 1440 }, // Sunday     12 PM – 12 AM
  { open: 720, close: 1440 }, // Monday
  { open: 720, close: 1440 }, // Tuesday
  { open: 720, close: 1440 }, // Wednesday
  { open: 720, close: 1560 }, // Thursday   12 PM – 2 AM
  { open: 720, close: 1560 }, // Friday
  { open: 780, close: 1500 }, // Saturday   1 PM – 1 AM
];

const MENU_CATEGORIES = [
  { id: "burgers", label: "Burgers" },
  { id: "grill", label: "Grilled Food" },
  { id: "sides", label: "Sides" },
  { id: "drinks", label: "Drinks" },
];

const IMG = "assets/images/menu/";

const MENU_ITEMS = [
  /* ---------- Burgers ---------- */
  {
    id: "b-signature",
    category: "burgers",
    name: "The Smoke & Bun",
    description: "Double 120g Angus patties, smoked cheddar, caramelised onions, pickles and our house smoke sauce on a toasted brioche.",
    price: 345,
    image: "assets/images/hero-burger.jpg",
    tag: { label: "Bestseller", type: "" },
  },
  {
    id: "b-double-smash",
    category: "burgers",
    name: "Double Smash",
    description: "Two crispy-edged smashed patties, double American cheese, dill pickles, shredded lettuce and burger sauce.",
    price: 315,
    image: IMG + "double-smash.jpg",
  },
  {
    id: "b-smokehouse",
    category: "burgers",
    name: "Smokehouse BBQ",
    description: "Angus patty, crispy beef pastrami, aged cheddar, onion crunch and hickory BBQ glaze.",
    price: 385,
    image: IMG + "smokehouse-bbq.jpg",
    tag: { label: "Chef's Pick", type: "" },
  },
  {
    id: "b-triple",
    category: "burgers",
    name: "Triple Threat",
    description: "Three smashed patties, triple cheese, grilled onions and garlic aioli. Not for the faint-hearted.",
    price: 445,
    image: IMG + "triple-threat.jpg",
  },
  {
    id: "b-firecracker",
    category: "burgers",
    name: "Firecracker",
    description: "Angus patty, pepper jack, charred jalapeños, crispy beef bacon and sriracha mayo.",
    price: 360,
    image: IMG + "firecracker.jpg",
    tag: { label: "Spicy", type: "spicy" },
  },
  {
    id: "b-classic",
    category: "burgers",
    name: "Classic Cheese",
    description: "Flame-grilled Angus patty, cheddar, tomato, red onion, lettuce and pickles. Simple and perfect.",
    price: 275,
    image: IMG + "classic-cheese.jpg",
  },
  {
    id: "b-mushroom",
    category: "burgers",
    name: "Mushroom Swiss",
    description: "Angus patty, sautéed garlic mushrooms, melted Swiss cheese and truffle mayo. Served with a cup of fries.",
    price: 375,
    image: IMG + "mushroom-swiss.jpg",
    tag: { label: "New", type: "new" },
  },

  /* ---------- Grilled Food ---------- */
  {
    id: "g-ribs",
    category: "grill",
    name: "Smoked Beef Ribs",
    description: "Slow-smoked for 8 hours, glazed in house BBQ sauce. Served with pickled slaw and fries.",
    price: 895,
    image: IMG + "bbq-ribs.jpg",
    tag: { label: "Signature", type: "" },
  },
  {
    id: "g-mixed",
    category: "grill",
    name: "Mixed Grill Platter",
    description: "Kofta, shish tawook, beef kebab and lamb chops over charcoal, with grilled vegetables, tahini and bread. Serves 2.",
    price: 1150,
    image: IMG + "mixed-grill.jpg",
    tag: { label: "Sharing", type: "new" },
  },
  {
    id: "g-ribeye",
    category: "grill",
    name: "Ribeye Steak 300g",
    description: "Grain-fed ribeye, charcoal-seared and rested, with chimichurri and your choice of side.",
    price: 1250,
    image: IMG + "ribeye.jpg",
  },
  {
    id: "g-steak-frites",
    category: "grill",
    name: "Steak Frites",
    description: "Flame-grilled striploin, sliced and served with herb fries and peppercorn sauce.",
    price: 795,
    image: IMG + "steak-frites.jpg",
  },
  {
    id: "g-lemon-chicken",
    category: "grill",
    name: "Lemon Herb Chicken",
    description: "Marinated chicken breast grilled with lemon, garlic and rosemary, with charred seasonal vegetables.",
    price: 425,
    image: IMG + "lemon-herb-chicken.jpg",
  },
  {
    id: "g-peri-chicken",
    category: "grill",
    name: "Peri-Peri Chicken",
    description: "Flame-grilled chicken in our fiery peri-peri marinade, with buttered vegetables and rice.",
    price: 445,
    image: IMG + "peri-peri-chicken.jpg",
    tag: { label: "Spicy", type: "spicy" },
  },

  /* ---------- Sides ---------- */
  {
    id: "s-truffle",
    category: "sides",
    name: "Truffle Parmesan Fries",
    description: "Hand-cut fries tossed in truffle oil, parmesan and fresh parsley.",
    price: 155,
    image: IMG + "truffle-fries.jpg",
    tag: { label: "Bestseller", type: "" },
  },
  {
    id: "s-cajun",
    category: "sides",
    name: "Cajun Fries",
    description: "Crispy skin-on fries with our smoky Cajun spice blend and garlic dip.",
    price: 95,
    image: IMG + "cajun-fries.jpg",
  },
  {
    id: "s-rings",
    category: "sides",
    name: "Crispy Onion Rings",
    description: "Thick-cut onion rings in a light, crunchy batter with chipotle ranch.",
    price: 125,
    image: IMG + "onion-rings.jpg",
  },
  {
    id: "s-bowl",
    category: "sides",
    name: "Garden Bowl",
    description: "Avocado, cherry tomatoes, chickpeas, roasted sweet potato, red cabbage and lemon-tahini dressing.",
    price: 185,
    image: IMG + "garden-bowl.jpg",
    tag: { label: "Vegan", type: "veg" },
  },

  /* ---------- Drinks ---------- */
  {
    id: "d-oreo",
    category: "drinks",
    name: "Oreo Cookie Shake",
    description: "Thick vanilla ice cream blended with crushed cookies and chocolate drizzle.",
    price: 165,
    image: IMG + "oreo-shake.jpg",
    tag: { label: "Bestseller", type: "" },
  },
  {
    id: "d-strawberry",
    category: "drinks",
    name: "Strawberry Shake",
    description: "Fresh strawberries, vanilla ice cream and whole milk.",
    price: 155,
    image: IMG + "strawberry-shake.jpg",
  },
  {
    id: "d-lemon-mint",
    category: "drinks",
    name: "Lemon Mint",
    description: "Cairo's favourite: fresh lemon blended with mint and crushed ice.",
    price: 85,
    image: IMG + "lemon-mint.jpg",
  },
  {
    id: "d-hibiscus",
    category: "drinks",
    name: "Hibiscus Berry Cooler",
    description: "Chilled karkadeh with strawberry, lime and a splash of soda.",
    price: 95,
    image: IMG + "hibiscus-cooler.jpg",
    tag: { label: "New", type: "new" },
  },
  {
    id: "d-latte",
    category: "drinks",
    name: "Iced Spanish Latte",
    description: "Double espresso shot over ice with sweetened condensed milk.",
    price: 110,
    image: IMG + "iced-latte.jpg",
  },
  {
    id: "d-mocktails",
    category: "drinks",
    name: "Sunset Mocktail",
    description: "Ask for today's flavour: passion fruit, mango-chili or mixed berry. Alcohol-free.",
    price: 135,
    image: IMG + "sunset-mocktails.jpg",
  },
];
