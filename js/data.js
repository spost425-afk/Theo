/* Theo — NYC restaurant knowledge base.
 *
 * Every entry is tagged across the dimensions the decision engine scores on:
 * cuisine, area, price (1-4 = $ to $$$$), vibe, noise, occasions, category,
 * and signature dishes for the hype reel.
 *
 * category: classic | trendy | new | hidden-gem | casual | splurge
 * book:     walk-in | easy | tough | impossible
 * standout: true = so good it can override a learned aversion
 */

const CUISINES = [
  "italian", "french", "american", "steakhouse", "japanese", "korean",
  "chinese", "thai", "mexican", "indian", "mediterranean", "middle-eastern",
  "caribbean", "peruvian", "seafood", "pizza", "deli-jewish", "spanish", "british",
];

const VIBES = [
  "romantic", "sceney", "old-school", "cozy", "buzzy", "elegant",
  "casual", "fun", "intimate", "lively", "low-key", "grand",
];

const OCCASIONS = [
  "date-night", "special-occasion", "casual-dinner", "group-hang",
  "quick-bite", "drinks-and-snacks", "weekend-lunch",
];

const RESTAURANTS = [
  // ---------- ITALIAN: the canon ----------
  {
    id: "carbone", name: "Carbone", hood: "Greenwich Village", area: "west-village", borough: "Manhattan",
    cuisine: ["italian"], price: 4, vibe: ["sceney", "old-school", "grand"], noise: "loud",
    occasions: ["special-occasion", "date-night"], category: "classic", opened: 2013, rating: 4.7,
    standout: true, book: "impossible",
    blurb: "The Major Food Group temple of red-sauce maximalism — tuxedoed captains, tableside Caesar, celebrities two tables over.",
    dishes: [
      ["Spicy Rigatoni Vodka", "The most imitated pasta in America. Accept no substitutes."],
      ["Veal Parmesan", "A cutlet the size of a hubcap, and worth every inch."],
      ["Tableside Caesar", "Built at the table with theatrical flair."],
    ],
  },
  {
    id: "via-carota", name: "Via Carota", hood: "West Village", area: "west-village", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["cozy", "romantic", "buzzy"], noise: "moderate",
    occasions: ["date-night", "weekend-lunch", "casual-dinner"], category: "classic", opened: 2014, rating: 4.8,
    standout: true, book: "tough",
    blurb: "Jody Williams and Rita Sodi's gioia — a Tuscan trattoria so beloved the wait itself is a West Village institution.",
    dishes: [
      ["Cacio e Pepe", "Silky, peppery, perfect."],
      ["Insalata Verde", "Yes, a green salad is a signature. It's that good."],
      ["Svizzerina", "Hand-chopped steak, char outside, buttery within."],
    ],
  },
  {
    id: "i-sodi", name: "I Sodi", hood: "West Village", area: "west-village", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["intimate", "elegant", "romantic"], noise: "moderate",
    occasions: ["date-night", "special-occasion"], category: "classic", opened: 2008, rating: 4.8,
    standout: true, book: "impossible",
    blurb: "Rita Sodi's austere, perfect Florentine dining room. The lasagna has its own fan club.",
    dishes: [
      ["Lasagna al Forno", "Twenty-ish whisper-thin layers. A religious experience."],
      ["Negroni Menu", "A full page of stirred, bitter perfection."],
      ["Pollo al Burro", "Butter-basted chicken, Florentine style."],
    ],
  },
  {
    id: "lilia", name: "Lilia", hood: "Williamsburg", area: "bk-north", borough: "Brooklyn",
    cuisine: ["italian"], price: 3, vibe: ["buzzy", "elegant", "lively"], noise: "loud",
    occasions: ["date-night", "special-occasion", "group-hang"], category: "classic", opened: 2016, rating: 4.7,
    standout: true, book: "impossible",
    blurb: "Missy Robbins' pasta cathedral in a converted auto-body shop. Still one of Brooklyn's defining reservations.",
    dishes: [
      ["Mafaldini", "Pink peppercorn and parmigiano. The signature."],
      ["Sheep's Milk Cheese Agnolotti", "Saffron, dried tomato, delicate as lace."],
      ["Grilled Clams", "Charred, briny, doused in calabrian chili butter."],
    ],
  },
  {
    id: "don-angie", name: "Don Angie", hood: "West Village", area: "west-village", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["sceney", "fun", "buzzy"], noise: "loud",
    occasions: ["date-night", "special-occasion"], category: "trendy", opened: 2017, rating: 4.7,
    standout: true, book: "impossible",
    blurb: "Italian-American through a disco ball — the pinwheel lasagna launched a thousand reels and the hype never cooled.",
    dishes: [
      ["Lasagna for Two", "The famous pinwheels, bronzed and bubbling."],
      ["Chrysanthemum Salad", "Bitter greens, sesame, genius."],
      ["Stuffed Garlic Flatbread", "Robiola-filled, ridiculous, required."],
    ],
  },
  {
    id: "torrisi", name: "Torrisi", hood: "Nolita", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["italian"], price: 4, vibe: ["sceney", "elegant", "grand"], noise: "moderate",
    occasions: ["special-occasion", "date-night"], category: "trendy", opened: 2022, rating: 4.7,
    standout: true, book: "impossible",
    blurb: "Rich Torrisi's love letter to old New York in the Puck Building — part critical darling, part social scene.",
    dishes: [
      ["Tortellini alla Panna", "Cream, parmesan, restraint. Perfection."],
      ["Devil's Chicken", "Crisp, fiery, iconic."],
      ["Duck Steak au Poivre", "Chinatown-meets-Little-Italy in one dish."],
    ],
  },
  {
    id: "rezdora", name: "Rezdôra", hood: "Flatiron", area: "flatiron-chelsea", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["buzzy", "cozy", "lively"], noise: "loud",
    occasions: ["date-night", "special-occasion"], category: "classic", opened: 2019, rating: 4.7,
    standout: true, book: "tough",
    blurb: "Emilia-Romagna's grandmother-style pastas, Michelin-starred and worth the hunt for a seat.",
    dishes: [
      ["Grandma Walking Through Forest", "The tasting of five handmade pastas."],
      ["Uovo Raviolo", "One giant raviolo, runny yolk center."],
      ["Gnocco Fritto", "Puffed fried dough with mortadella."],
    ],
  },
  {
    id: "lartusi", name: "L'Artusi", hood: "West Village", area: "west-village", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["buzzy", "elegant", "lively"], noise: "loud",
    occasions: ["date-night", "group-hang"], category: "classic", opened: 2008, rating: 4.6,
    standout: false, book: "tough",
    blurb: "The reliable West Village date-night machine — polished service, roaring room, pastas that never miss.",
    dishes: [
      ["Cacio e Pepe", "A benchmark version."],
      ["Roasted Mushrooms", "Pancetta, fried egg — the sleeper hit."],
      ["Olive Oil Cake", "The dessert people plan around."],
    ],
  },
  {
    id: "emilios-ballato", name: "Emilio's Ballato", hood: "Nolita", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["old-school", "sceney", "intimate"], noise: "moderate",
    occasions: ["date-night", "casual-dinner"], category: "classic", opened: 1956, rating: 4.5,
    standout: false, book: "walk-in",
    blurb: "A 1956 red-sauce time capsule where Emilio holds court up front and A-listers slip into the back room.",
    dishes: [
      ["Spaghetti Pomodoro", "Simple, ancient, right."],
      ["Veal Milanese", "Pounded thin, fried golden."],
      ["Chicken Scarpariello", "Vinegary, garlicky, old New York."],
    ],
  },
  {
    id: "bamontes", name: "Bamonte's", hood: "Williamsburg", area: "bk-north", borough: "Brooklyn",
    cuisine: ["italian"], price: 2, vibe: ["old-school", "low-key", "cozy"], noise: "quiet",
    occasions: ["casual-dinner", "weekend-lunch"], category: "hidden-gem", opened: 1900, rating: 4.3,
    standout: false, book: "easy",
    blurb: "Open since 1900 — tuxedoed waiters, rotary phone booth, and the borough's most time-warped red sauce.",
    dishes: [
      ["Pork Chops with Peppers", "The move, per a century of regulars."],
      ["Baked Clams", "Garlicky, breadcrumbed, timeless."],
      ["Cheese Ravioli", "House-made since before your grandparents."],
    ],
  },
  {
    id: "cafe-mars", name: "Cafe Mars", hood: "Gowanus", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["italian"], price: 3, vibe: ["fun", "buzzy", "casual"], noise: "loud",
    occasions: ["date-night", "group-hang", "casual-dinner"], category: "trendy", opened: 2022, rating: 4.5,
    standout: false, book: "tough",
    blurb: "The 'weird Italian' spot — playful, technicolor takes on the canon from two fine-dining vets having fun.",
    dishes: [
      ["Rigatoni allo Zolfo", "Sulfur-yellow, silky, signature."],
      ["Mortadella Sandwich Course", "A tiny perfect interlude."],
      ["Olive Oil Soft Serve", "Sweet-savory finish."],
    ],
  },
  {
    id: "roscioli", name: "Roscioli", hood: "SoHo", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["intimate", "buzzy", "elegant"], noise: "moderate",
    occasions: ["date-night", "special-occasion"], category: "trendy", opened: 2023, rating: 4.6,
    standout: false, book: "tough",
    blurb: "Rome's legendary salumeria transplanted to SoHo — carbonara upstairs, a cellar tasting below.",
    dishes: [
      ["Carbonara", "The Roman gold standard, now local."],
      ["Burrata with Sun-Dried Tomatoes", "Flown-in, unfair."],
      ["Cacio e Pepe", "Tonnarelli, pecorino, restraint."],
    ],
  },
  {
    id: "misi", name: "Misi", hood: "Williamsburg", area: "bk-north", borough: "Brooklyn",
    cuisine: ["italian"], price: 3, vibe: ["elegant", "buzzy", "lively"], noise: "loud",
    occasions: ["date-night", "group-hang"], category: "classic", opened: 2018, rating: 4.5,
    standout: false, book: "tough",
    blurb: "Missy Robbins' vegetable-and-pasta sequel to Lilia on the Williamsburg waterfront.",
    dishes: [
      ["Occhi", "Sheep's milk-filled 'little eyes' in brown butter."],
      ["Fettuccine Buro e Parmigiano", "Deceptively simple, devastating."],
      ["Whipped Ricotta", "With sea salt and olive oil bread."],
    ],
  },
  {
    id: "il-leone", name: "Il Leone", hood: "Park Slope", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["italian", "pizza"], price: 2, vibe: ["cozy", "casual", "low-key"], noise: "moderate",
    occasions: ["casual-dinner", "weekend-lunch"], category: "hidden-gem", opened: 2025, rating: 4.4,
    standout: false, book: "walk-in",
    blurb: "A Neapolitan pizza migrant from Maine, now short on seats and long on blistered, leopard-spotted pies.",
    dishes: [
      ["Margherita", "Wood-fired, 90 seconds, perfect char."],
      ["Seasonal White Pie", "Whatever's at the greenmarket."],
      ["Wood-Roasted Vegetables", "From the same fire as the pies."],
    ],
  },

  // ---------- FRENCH ----------
  {
    id: "balthazar", name: "Balthazar", hood: "SoHo", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["french"], price: 3, vibe: ["grand", "buzzy", "old-school"], noise: "loud",
    occasions: ["weekend-lunch", "date-night", "group-hang"], category: "classic", opened: 1997, rating: 4.5,
    standout: false, book: "easy",
    blurb: "McNally's eternal SoHo brasserie — mirrored walls, three-tier seafood towers, and the best people-watching in the city.",
    dishes: [
      ["Le Grand Plateau", "The seafood tower that defines the genre."],
      ["Steak Frites", "Brasserie standard, done right for 25+ years."],
      ["Duck Shepherd's Pie", "The insiders' order."],
    ],
  },
  {
    id: "frenchette", name: "Frenchette", hood: "Tribeca", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["french"], price: 3, vibe: ["elegant", "buzzy", "sceney"], noise: "loud",
    occasions: ["date-night", "special-occasion"], category: "classic", opened: 2018, rating: 4.6,
    standout: false, book: "tough",
    blurb: "Balthazar alums gone natural-wine — a Tribeca bistro that made duck frites and amber lighting cool again.",
    dishes: [
      ["Duck Frites", "The signature — crisp, rosy, indulgent."],
      ["Brouillé", "Soft scrambled eggs with escargots. Trust it."],
      ["Île Flottante", "A cloud of a dessert."],
    ],
  },
  {
    id: "le-veau-dor", name: "Le Veau d'Or", hood: "Upper East Side", area: "uptown", borough: "Manhattan",
    cuisine: ["french"], price: 3, vibe: ["old-school", "intimate", "elegant"], noise: "quiet",
    occasions: ["date-night", "special-occasion"], category: "trendy", opened: 1937, rating: 4.6,
    standout: false, book: "tough",
    blurb: "The 1937 bistro revived by the Frenchette team — old Paris bones, prix-fixe only, instantly beloved all over again.",
    dishes: [
      ["Oeuf Norvégien", "Smoked-salmon-draped egg, pure retro glamour."],
      ["Tournedos", "Beef in a sauce your grandfather would salute."],
      ["Baba au Rhum", "Doused tableside."],
    ],
  },
  {
    id: "raouls", name: "Raoul's", hood: "SoHo", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["french"], price: 3, vibe: ["sceney", "old-school", "intimate"], noise: "loud",
    occasions: ["date-night", "drinks-and-snacks"], category: "classic", opened: 1975, rating: 4.6,
    standout: true, book: "tough",
    blurb: "A 1975 SoHo bistro that still feels illicit — dim, red-boothed, and home of the city's most famous burger (14 a night).",
    dishes: [
      ["Burger au Poivre", "Limited nightly run. Plan accordingly."],
      ["Steak au Poivre", "The full-size legend."],
      ["Artichoke Vinaigrette", "Classic since Nixon was president."],
    ],
  },
  {
    id: "chez-fifi", name: "Chez Fifi", hood: "Upper East Side", area: "uptown", borough: "Manhattan",
    cuisine: ["french"], price: 4, vibe: ["sceney", "elegant", "intimate"], noise: "moderate",
    occasions: ["date-night", "special-occasion"], category: "trendy", opened: 2024, rating: 4.5,
    standout: false, book: "impossible",
    blurb: "A townhouse bistro from the Sant Ambroeus orbit that became the UES's toughest table almost overnight.",
    dishes: [
      ["Poulet Frites", "Roast chicken for two, burnished and rich."],
      ["Escargots", "Garlic butter, proper baguette."],
      ["Chocolate Mousse", "Served with theatrical generosity."],
    ],
  },
  {
    id: "le-rock", name: "Le Rock", hood: "Rockefeller Center", area: "midtown", borough: "Manhattan",
    cuisine: ["french"], price: 3, vibe: ["grand", "buzzy", "elegant"], noise: "loud",
    occasions: ["date-night", "special-occasion", "group-hang"], category: "trendy", opened: 2022, rating: 4.5,
    standout: false, book: "tough",
    blurb: "Frenchette's art-deco Midtown sibling in 30 Rock — power lunch by day, glamorous din by night.",
    dishes: [
      ["Duck au Poivre", "A Midtown showstopper."],
      ["Fluke Meunière", "Brown butter elegance."],
      ["Paris-Brest", "Hazelnut cream halo."],
    ],
  },
  {
    id: "deux-amis", name: "Deux Amis", hood: "Midtown East", area: "midtown", borough: "Manhattan",
    cuisine: ["french"], price: 2, vibe: ["cozy", "low-key", "intimate"], noise: "quiet",
    occasions: ["date-night", "casual-dinner"], category: "hidden-gem", opened: 2018, rating: 4.4,
    standout: false, book: "easy",
    blurb: "An understated Midtown bistro where you can actually hear each other — wine, steak frites, zero scene.",
    dishes: [
      ["Steak Frites", "Honest, unfussy, correct."],
      ["Moules Marinières", "White wine, garlic, baguette for the broth."],
      ["Crème Brûlée", "Cracked with a satisfying tap."],
    ],
  },

  // ---------- AMERICAN / STEAK / GRAND NY ----------
  {
    id: "4-charles", name: "4 Charles Prime Rib", hood: "West Village", area: "west-village", borough: "Manhattan",
    cuisine: ["steakhouse", "american"], price: 4, vibe: ["intimate", "old-school", "sceney"], noise: "moderate",
    occasions: ["special-occasion", "date-night"], category: "classic", opened: 2016, rating: 4.8,
    standout: true, book: "impossible",
    blurb: "32 seats in a candlelit townhouse basement — prime rib, martinis, and the most mythologized burger in Manhattan.",
    dishes: [
      ["The Burger", "Griddled, double-pattied, near-mythical."],
      ["English Cut Prime Rib", "Thin-sliced, rosy, ceremonial."],
      ["French Dip", "Prime rib's handheld encore."],
    ],
  },
  {
    id: "peter-luger", name: "Peter Luger", hood: "Williamsburg", area: "bk-north", borough: "Brooklyn",
    cuisine: ["steakhouse"], price: 4, vibe: ["old-school", "grand", "lively"], noise: "loud",
    occasions: ["special-occasion", "group-hang"], category: "classic", opened: 1887, rating: 4.4,
    standout: false, book: "tough",
    blurb: "The 1887 porterhouse cathedral — beer-hall tables, gruff waiters, sizzling platters. An institution, full stop.",
    dishes: [
      ["Porterhouse for Two", "Dry-aged, butter-basted, served sizzling."],
      ["Thick-Cut Bacon", "An appetizer of pure conviction."],
      ["Luger Burger", "Lunch-only legend."],
    ],
  },
  {
    id: "keens", name: "Keens Steakhouse", hood: "Midtown", area: "midtown", borough: "Manhattan",
    cuisine: ["steakhouse"], price: 4, vibe: ["old-school", "grand", "cozy"], noise: "moderate",
    occasions: ["special-occasion", "group-hang"], category: "classic", opened: 1885, rating: 4.7,
    standout: true, book: "tough",
    blurb: "90,000 churchwarden pipes on the ceiling and the best mutton chop in America. Herald Square's time machine.",
    dishes: [
      ["Mutton Chop", "The legendary saddle of lamb."],
      ["Prime Porterhouse", "Peter Luger's Manhattan rival."],
      ["Single-Malt List", "One of the deepest in the country."],
    ],
  },
  {
    id: "gage-tollner", name: "Gage & Tollner", hood: "Downtown Brooklyn", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["american", "seafood"], price: 3, vibe: ["grand", "old-school", "romantic"], noise: "moderate",
    occasions: ["date-night", "special-occasion"], category: "classic", opened: 1879, rating: 4.6,
    standout: false, book: "tough",
    blurb: "The gaslit 1879 chophouse gorgeously revived — cut-glass chandeliers, she-crab soup, Brooklyn grandeur.",
    dishes: [
      ["Parker House Rolls", "Warm, lacquered, inhalable."],
      ["She-Crab Soup", "Sherry-spiked Southern silk."],
      ["Chicken Français", "The sleeper main."],
    ],
  },
  {
    id: "the-grill", name: "The Grill", hood: "Midtown", area: "midtown", borough: "Manhattan",
    cuisine: ["american", "steakhouse"], price: 4, vibe: ["grand", "elegant", "sceney"], noise: "moderate",
    occasions: ["special-occasion"], category: "splurge", opened: 2017, rating: 4.6,
    standout: false, book: "tough",
    blurb: "Midcentury opulence in the landmark Seagram Building — tuxedos, tableside carts, honey-glazed duck.",
    dishes: [
      ["Prime Rib Cart", "Carved tableside under bronze."],
      ["Pasta à la Presse", "Squeezed through a silver duck press."],
      ["Honey-Glazed Duck", "Lacquered and carved for the table."],
    ],
  },
  {
    id: "minetta", name: "Minetta Tavern", hood: "Greenwich Village", area: "west-village", borough: "Manhattan",
    cuisine: ["american", "french"], price: 3, vibe: ["old-school", "sceney", "lively"], noise: "loud",
    occasions: ["date-night", "casual-dinner"], category: "classic", opened: 1937, rating: 4.6,
    standout: false, book: "tough",
    blurb: "A 1937 tavern polished by McNally into a clubby bistro — home of the Black Label Burger.",
    dishes: [
      ["Black Label Burger", "Dry-aged blend, caramelized onions, $40 of no regrets."],
      ["Bone Marrow", "With sea salt and sourdough."],
      ["Roasted Chicken for Two", "The quiet star."],
    ],
  },
  {
    id: "corner-store", name: "The Corner Store", hood: "SoHo", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["american"], price: 3, vibe: ["sceney", "fun", "buzzy"], noise: "loud",
    occasions: ["date-night", "group-hang", "drinks-and-snacks"], category: "trendy", opened: 2024, rating: 4.4,
    standout: false, book: "impossible",
    blurb: "Velvet curtains, caviar rolls, and a wagyu French dip — SoHo's celebrity-magnet diner-deluxe.",
    dishes: [
      ["Lobster & Caviar Roll", "The order everyone photographs."],
      ["Wagyu French Dip", "Decadence in sandwich form."],
      ["Spinach Artichoke Dip", "Retro, molten, crave-worthy."],
    ],
  },
  {
    id: "polo-bar", name: "The Polo Bar", hood: "Midtown", area: "midtown", borough: "Manhattan",
    cuisine: ["american"], price: 4, vibe: ["sceney", "elegant", "cozy"], noise: "moderate",
    occasions: ["special-occasion", "date-night"], category: "splurge", opened: 2015, rating: 4.5,
    standout: false, book: "impossible",
    blurb: "Ralph Lauren's equestrian clubhouse — mahogany, tartan, corned beef sandwiches, and wall-to-wall famous faces.",
    dishes: [
      ["Corned Beef Sandwich", "Ralph's own favorite."],
      ["Polo Bar Burger", "Club-room classic."],
      ["Brownie Sundae", "Arrives with sparkler energy."],
    ],
  },
  {
    id: "smithereens", name: "Smithereens", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["seafood", "american"], price: 3, vibe: ["intimate", "buzzy", "cozy"], noise: "moderate",
    occasions: ["date-night"], category: "new", opened: 2024, rating: 4.5,
    standout: false, book: "tough",
    blurb: "A tiny upstairs seafood spot that critics fell hard for — inventive, personal, and very East Village.",
    dishes: [
      ["Smoked Trout Profiterole", "Savory pastry genius."],
      ["Scallop Crudo", "Bright, precise, seasonal."],
      ["Fish Schnitzel", "Crisp and unexpected."],
    ],
  },
  {
    id: "deans", name: "Dean's", hood: "SoHo", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["british"], price: 2, vibe: ["cozy", "low-key", "casual"], noise: "moderate",
    occasions: ["casual-dinner", "drinks-and-snacks", "weekend-lunch"], category: "hidden-gem", opened: 2025, rating: 4.4,
    standout: false, book: "walk-in",
    blurb: "A walk-in-only British pub with polished coastal cooking, English wines, and properly poured Guinness.",
    dishes: [
      ["Fish in Crazy Water", "Coastal, ingredient-driven."],
      ["Sausage Roll", "Flaky, peppery, pub-perfect."],
      ["Guinness & Oysters", "The correct order."],
    ],
  },

  // ---------- JAPANESE / KOREAN / CHINESE / THAI ----------
  {
    id: "cote", name: "COTE", hood: "Flatiron", area: "flatiron-chelsea", borough: "Manhattan",
    cuisine: ["korean", "steakhouse"], price: 4, vibe: ["sceney", "buzzy", "fun"], noise: "loud",
    occasions: ["special-occasion", "group-hang", "date-night"], category: "trendy", opened: 2017, rating: 4.6,
    standout: true, book: "impossible",
    blurb: "Michelin-starred Korean BBQ meets American steakhouse — USDA Prime grilled tableside to a thumping soundtrack.",
    dishes: [
      ["Butcher's Feast", "Four cuts, banchan, egg soufflé — the move."],
      ["Steak & Eggs", "Caviar-topped tartare."],
      ["Soft Serve", "Soy-caramel finish."],
    ],
  },
  {
    id: "atomix", name: "Atomix", hood: "NoMad", area: "flatiron-chelsea", borough: "Manhattan",
    cuisine: ["korean"], price: 4, vibe: ["elegant", "intimate", "grand"], noise: "quiet",
    occasions: ["special-occasion"], category: "splurge", opened: 2018, rating: 4.9,
    standout: true, book: "impossible",
    blurb: "Junghyun Park's two-Michelin-star Korean tasting counter — routinely ranked among the best restaurants in the world.",
    dishes: [
      ["The Tasting Counter", "Ten-plus courses, each with its own art card."],
      ["Bansang Sequence", "Modern Korean formalwear."],
      ["Tea Pairing", "As considered as the wine."],
    ],
  },
  {
    id: "jeju", name: "Jeju Noodle Bar", hood: "West Village", area: "west-village", borough: "Manhattan",
    cuisine: ["korean"], price: 3, vibe: ["low-key", "cozy", "buzzy"], noise: "moderate",
    occasions: ["casual-dinner", "date-night"], category: "classic", opened: 2017, rating: 4.6,
    standout: false, book: "tough",
    blurb: "The world's first Michelin-starred noodle bar — Korean ramyun elevated without losing its soul.",
    dishes: [
      ["Gochu Ramyun", "The starred bowl."],
      ["Wagyu Brisket Ramyun", "Rich, deep, worth it."],
      ["Toro Ssam Bap", "Fatty tuna over crispy rice."],
    ],
  },
  {
    id: "sushi-noz", name: "Sushi Noz", hood: "Upper East Side", area: "uptown", borough: "Manhattan",
    cuisine: ["japanese"], price: 4, vibe: ["intimate", "elegant", "quiet"], noise: "quiet",
    occasions: ["special-occasion"], category: "splurge", opened: 2018, rating: 4.8,
    standout: true, book: "impossible",
    blurb: "An Edo-period temple of omakase built from Japanese cypress — eight seats, hinoki counter, transcendence.",
    dishes: [
      ["Omakase", "Edomae-style, aged and cured with obsession."],
      ["Uni Course", "Layered, ceremonial."],
      ["Tamago", "The final exam, aced."],
    ],
  },
  {
    id: "ikigai", name: "Ikigai", hood: "Fort Greene", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["japanese"], price: 4, vibe: ["intimate", "elegant", "low-key"], noise: "quiet",
    occasions: ["special-occasion", "date-night"], category: "hidden-gem", opened: 2024, rating: 4.6,
    standout: false, book: "easy",
    blurb: "A quiet Fort Greene kaiseki — seasonal, meticulous multi-course Japanese haute cuisine without the Manhattan markup.",
    dishes: [
      ["Kaiseki Progression", "Season-driven artistry, course by course."],
      ["Dobin Mushi", "Teapot broth ritual."],
      ["Seasonal Sashimi", "Whatever flew in that morning."],
    ],
  },
  {
    id: "raku", name: "Raku", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["japanese"], price: 2, vibe: ["low-key", "cozy", "casual"], noise: "quiet",
    occasions: ["casual-dinner", "quick-bite", "weekend-lunch"], category: "hidden-gem", opened: 2016, rating: 4.5,
    standout: false, book: "walk-in",
    blurb: "Serene handmade udon in a minimalist room — the antidote to a loud week.",
    dishes: [
      ["Mentaiko Cream Udon", "Spicy cod roe, cult favorite."],
      ["Duck Udon", "Deep, clean broth."],
      ["Uni Udon", "The splurge bowl."],
    ],
  },
  {
    id: "bonnies", name: "Bonnie's", hood: "Williamsburg", area: "bk-north", borough: "Brooklyn",
    cuisine: ["chinese", "american"], price: 2, vibe: ["fun", "buzzy", "casual"], noise: "loud",
    occasions: ["group-hang", "casual-dinner", "drinks-and-snacks"], category: "trendy", opened: 2021, rating: 4.5,
    standout: false, book: "tough",
    blurb: "Cantonese-American with swagger — cha siu McRib riffs, MSG martinis, and a room that's always a party.",
    dishes: [
      ["Cha Siu McRib", "The viral sandwich, deservedly."],
      ["MSG Martini", "Umami in a coupe."],
      ["Fried Milk", "Sweet, crisp, molten."],
    ],
  },
  {
    id: "eldridge-store", name: "Eldridge Street Store", hood: "Lower East Side", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["chinese", "american"], price: 1, vibe: ["fun", "low-key", "casual"], noise: "moderate",
    occasions: ["quick-bite", "casual-dinner"], category: "hidden-gem", opened: 2024, rating: 4.3,
    standout: false, book: "walk-in",
    blurb: "A tiny all-orange LES spot for American-Chinese classics and bubble tea — open till 4am on weekends.",
    dishes: [
      ["General Tso's", "The classic, done with love."],
      ["Bubble Tea", "With your lo mein, why not."],
      ["Salt & Pepper Wings", "3am-approved."],
    ],
  },
  {
    id: "shu-jiao", name: "Shu Jiao Fu Zhou", hood: "Chinatown", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["chinese"], price: 1, vibe: ["casual", "low-key"], noise: "moderate",
    occasions: ["quick-bite", "weekend-lunch"], category: "casual", opened: 2004, rating: 4.6,
    standout: true, book: "walk-in",
    blurb: "Handmade Fuzhou dumplings and peanut-butter noodles for pocket change — one of the city's great cheap meals.",
    dishes: [
      ["Pork & Chive Dumplings", "Ten for a few bucks, handmade daily."],
      ["Peanut Butter Noodles", "Legendary, ~$3."],
      ["Fish Ball Soup", "Fuzhou comfort."],
    ],
  },
  {
    id: "uncle-lou", name: "Uncle Lou", hood: "Chinatown", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["chinese"], price: 2, vibe: ["lively", "casual", "old-school"], noise: "loud",
    occasions: ["group-hang", "casual-dinner", "weekend-lunch"], category: "hidden-gem", opened: 2021, rating: 4.5,
    standout: false, book: "easy",
    blurb: "Big-hearted Cantonese banquet cooking — lazy susans, salt-baked chicken, and regulars who order like pros.",
    dishes: [
      ["Salt-Baked Chicken", "Juicy, fragrant, essential."],
      ["Lobster with Ginger & Scallion", "Banquet-mode on."],
      ["Beef Chow Fun", "Wok hei benchmark."],
    ],
  },
  {
    id: "soothr", name: "Soothr", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["thai"], price: 2, vibe: ["buzzy", "cozy", "lively"], noise: "moderate",
    occasions: ["casual-dinner", "date-night", "group-hang"], category: "trendy", opened: 2020, rating: 4.6,
    standout: false, book: "tough",
    blurb: "Regional Thai noodles with a devoted following — the sukhothai and tom yum bowls justify every wait.",
    dishes: [
      ["Sukhothai Noodles", "Sweet-spicy-sour balance, perfected."],
      ["Tom Yum Noodle Soup", "The one everyone comes back for."],
      ["Moo Krob", "Crispy pork belly, chili-lime."],
    ],
  },
  {
    id: "ugly-baby", name: "Ugly Baby", hood: "Carroll Gardens", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["thai"], price: 2, vibe: ["casual", "fun", "lively"], noise: "moderate",
    occasions: ["casual-dinner", "group-hang"], category: "classic", opened: 2017, rating: 4.6,
    standout: true, book: "easy",
    blurb: "Sirichai Sreparplarn's fearlessly hot regional Thai — no punches pulled, and a risk-taking new Williamsburg sequel on the way.",
    dishes: [
      ["Kua Kling", "Dry-fried southern curry. Bring water."],
      ["Duck Salad", "Hot, sour, loud with herbs."],
      ["Northern Thai Sausage", "Funky and unforgettable."],
    ],
  },

  // ---------- INDIAN / MIDDLE EASTERN / MEDITERRANEAN ----------
  {
    id: "semma", name: "Semma", hood: "Greenwich Village", area: "west-village", borough: "Manhattan",
    cuisine: ["indian"], price: 3, vibe: ["buzzy", "elegant", "lively"], noise: "loud",
    occasions: ["date-night", "special-occasion", "group-hang"], category: "trendy", opened: 2021, rating: 4.8,
    standout: true, book: "impossible",
    blurb: "Vijay Kumar's Michelin-starred South Indian — unapologetic Tamil home cooking that became one of NYC's defining restaurants.",
    dishes: [
      ["Gunpowder Dosa", "Crackling, ghee-slicked, iconic."],
      ["Nathai Pirattal", "Snails, once a village secret, now a star."],
      ["Attu Kari Sukka", "Goat that converts skeptics."],
    ],
  },
  {
    id: "dhamaka", name: "Dhamaka", hood: "Lower East Side", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["indian"], price: 3, vibe: ["lively", "fun", "buzzy"], noise: "loud",
    occasions: ["group-hang", "date-night", "casual-dinner"], category: "trendy", opened: 2021, rating: 4.6,
    standout: false, book: "tough",
    blurb: "'Forgotten' regional Indian with maximum heat and zero compromise, from the Unapologetic Foods crew.",
    dishes: [
      ["Champaran Meat", "Mutton slow-cooked with a pound of garlic."],
      ["Doh Khleh", "Meghalayan pork salad wake-up call."],
      ["Litti Chokha", "Bihari roadside classic."],
    ],
  },
  {
    id: "masalawala", name: "Masalawala & Sons", hood: "Park Slope", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["indian"], price: 2, vibe: ["cozy", "lively", "fun"], noise: "moderate",
    occasions: ["casual-dinner", "date-night", "group-hang"], category: "trendy", opened: 2022, rating: 4.5,
    standout: false, book: "tough",
    blurb: "Bengali home cooking in Park Slope from the same fearless team — smoked goat and mustard-oil everything.",
    dishes: [
      ["Kosha Mangsho", "Slow-braised goat, deep and dark."],
      ["Smoked Bhorta Platter", "Mash it, mix it, marvel."],
      ["Luchi", "Puffed bread for the gravy."],
    ],
  },
  {
    id: "pangat", name: "Pangat", hood: "Park Slope", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["indian"], price: 2, vibe: ["low-key", "casual", "cozy"], noise: "quiet",
    occasions: ["casual-dinner", "weekend-lunch"], category: "new", opened: 2025, rating: 4.4,
    standout: false, book: "walk-in",
    blurb: "Maharashtrian specialties from a Masalawala alum — thali-style Sunday feasts the neighborhood is just discovering.",
    dishes: [
      ["Misal Pav", "Spicy sprout curry, buttered rolls."],
      ["Sunday Thali", "The full Maharashtrian spread."],
      ["Kothimbir Vadi", "Crisp cilantro fritters."],
    ],
  },
  {
    id: "gymkhana", name: "Gymkhana", hood: "NoMad", area: "flatiron-chelsea", borough: "Manhattan",
    cuisine: ["indian"], price: 4, vibe: ["grand", "elegant", "sceney"], noise: "moderate",
    occasions: ["special-occasion", "date-night"], category: "new", opened: 2026, rating: 4.6,
    standout: false, book: "impossible",
    blurb: "London's two-Michelin-star Punjabi clubhouse lands in NoMad — colonial-club decor, game meats, serious spice.",
    dishes: [
      ["Kid Goat Methi Keema", "The famous one — ask for the brains."],
      ["Muntjac Biryani", "Pastry-sealed theater."],
      ["Wild Tiger Prawns", "Char-grilled, red-chutney-slicked."],
    ],
  },
  {
    id: "oresh", name: "Or'esh", hood: "SoHo", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["mediterranean", "middle-eastern"], price: 3, vibe: ["sceney", "buzzy", "lively"], noise: "loud",
    occasions: ["date-night", "group-hang", "special-occasion"], category: "new", opened: 2026, rating: 4.5,
    standout: false, book: "impossible",
    blurb: "Live-fire Mediterranean that rocketed to hardest-table status within weeks of opening — bold, creative, very SoHo.",
    dishes: [
      ["Sliced Tuna & Bagel", "The dish everyone's arguing about."],
      ["Live-Fire Lamb", "Smoke, char, drama."],
      ["Charred Eggplant", "Silk under fire."],
    ],
  },
  {
    id: "shukette", name: "Shukette", hood: "Chelsea", area: "flatiron-chelsea", borough: "Manhattan",
    cuisine: ["middle-eastern", "mediterranean"], price: 3, vibe: ["lively", "fun", "buzzy"], noise: "loud",
    occasions: ["group-hang", "date-night", "casual-dinner"], category: "trendy", opened: 2021, rating: 4.5,
    standout: false, book: "tough",
    blurb: "A rowdy, delicious Middle Eastern party — laffa fresh off the dome, dips you'll mop to the last drop.",
    dishes: [
      ["Frena Bread + Dips", "The mandatory opener."],
      ["Fish in a Cage", "Whole fish, herb-stuffed, flame-licked."],
      ["Labneh Soft Serve", "Tangy-sweet mic drop."],
    ],
  },
  {
    id: "miss-ada", name: "Miss Ada", hood: "Fort Greene", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["middle-eastern", "mediterranean"], price: 3, vibe: ["romantic", "cozy", "buzzy"], noise: "moderate",
    occasions: ["date-night", "weekend-lunch"], category: "trendy", opened: 2017, rating: 4.5,
    standout: false, book: "tough",
    blurb: "Israeli-Mediterranean charmer with a backyard garden made for long golden-hour dinners.",
    dishes: [
      ["Hummus with Lamb Ragù", "Warm, rich, essential."],
      ["Grilled Branzino", "Charred lemon, garden herbs."],
      ["Malabi", "Rosewater custard finish."],
    ],
  },
  {
    id: "laser-wolf", name: "Laser Wolf", hood: "Williamsburg", area: "bk-north", borough: "Brooklyn",
    cuisine: ["middle-eastern"], price: 3, vibe: ["buzzy", "fun", "lively"], noise: "loud",
    occasions: ["group-hang", "date-night"], category: "trendy", opened: 2022, rating: 4.5,
    standout: false, book: "tough",
    blurb: "Philly's famed shipudiya on a Williamsburg rooftop — skewers, endless salatim, skyline views.",
    dishes: [
      ["Salatim Spread", "A dozen little dishes, included."],
      ["Koobideh Skewer", "Charcoal-kissed."],
      ["Chocolate Sundae", "Tahini-caramel finish, skyline included."],
    ],
  },

  // ---------- SEAFOOD / SPANISH / PERUVIAN / CARIBBEAN / MEXICAN ----------
  {
    id: "penny", name: "Penny", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["seafood"], price: 3, vibe: ["buzzy", "intimate", "sceney"], noise: "moderate",
    occasions: ["date-night", "drinks-and-snacks"], category: "trendy", opened: 2024, rating: 4.6,
    standout: false, book: "tough",
    blurb: "A marble raw-bar counter where the seafood tower is the whole point — spare, chic, and instantly essential.",
    dishes: [
      ["The Set", "Oysters, clams, whatever's pristine."],
      ["Peel & Eat Shrimp", "With drawn butter, no shame."],
      ["Dessert Martini", "The correct closer."],
    ],
  },
  {
    id: "cervos", name: "Cervo's", hood: "Lower East Side", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["seafood", "spanish"], price: 3, vibe: ["intimate", "buzzy", "cozy"], noise: "loud",
    occasions: ["date-night", "drinks-and-snacks"], category: "trendy", opened: 2018, rating: 4.6,
    standout: false, book: "tough",
    blurb: "Iberian-inflected seafood in a sliver of a room — head-on prawns, vinho verde, dim-lit LES romance.",
    dishes: [
      ["Head-On Prawns", "Garlic, chili, bread for the oil."],
      ["Fried Hake Sandwich", "Lunchtime legend."],
      ["Razor Clams", "A la plancha, lemon-bright."],
    ],
  },
  {
    id: "sailor", name: "Sailor", hood: "Fort Greene", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["seafood", "american"], price: 3, vibe: ["cozy", "buzzy", "intimate"], noise: "moderate",
    occasions: ["date-night", "casual-dinner"], category: "trendy", opened: 2023, rating: 4.6,
    standout: false, book: "tough",
    blurb: "April Bloomfield's nautical Fort Greene bistro — gutsy, precise cooking that made critics swoon all over again.",
    dishes: [
      ["Lamb Ribs", "Sticky, charred, signature."],
      ["Dover Sole", "Brown butter, perfectly boned."],
      ["Pommes Purée", "Butter ratio: heroic."],
    ],
  },
  {
    id: "llama-san", name: "Llama San", hood: "Greenwich Village", area: "west-village", borough: "Manhattan",
    cuisine: ["peruvian", "japanese"], price: 3, vibe: ["elegant", "buzzy", "intimate"], noise: "moderate",
    occasions: ["date-night", "special-occasion"], category: "trendy", opened: 2019, rating: 4.6,
    standout: false, book: "tough",
    blurb: "Nikkei cuisine — Peruvian-Japanese — rendered with fine-dining polish and downtown cool.",
    dishes: [
      ["Tuna Tostada", "The two-bite thesis statement."],
      ["Squid Rice", "Smoky, briny depth."],
      ["Lucuma Dessert", "Peru's favorite fruit, transformed."],
    ],
  },
  {
    id: "corima", name: "Corima", hood: "Two Bridges", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["mexican"], price: 3, vibe: ["intimate", "buzzy", "low-key"], noise: "moderate",
    occasions: ["date-night", "special-occasion"], category: "new", opened: 2024, rating: 4.6,
    standout: false, book: "tough",
    blurb: "Chihuahuan-rooted tasting plates with Japanese technique — one of the most exciting kitchens downtown.",
    dishes: [
      ["Blue Corn Tetela", "Masa artistry."],
      ["Aged Duck Mole", "Deep, dark, days in the making."],
      ["Sotol Pairing", "Chihuahua's answer to mezcal."],
    ],
  },
  {
    id: "oxomoco", name: "Oxomoco", hood: "Greenpoint", area: "bk-north", borough: "Brooklyn",
    cuisine: ["mexican"], price: 3, vibe: ["buzzy", "lively", "fun"], noise: "loud",
    occasions: ["date-night", "group-hang", "weekend-lunch"], category: "trendy", opened: 2018, rating: 4.5,
    standout: false, book: "tough",
    blurb: "Michelin-starred wood-fired Mexican in a skylit Greenpoint room — beet 'chorizo' tacos to lamb barbacoa.",
    dishes: [
      ["Lamb Barbacoa Taco", "Smoke-perfumed, hand-pressed tortilla."],
      ["Beet Chorizo Tostada", "Vegetarian flex."],
      ["Mezcal Margarita", "Smoky-tart benchmark."],
    ],
  },
  {
    id: "taqueria-ramirez", name: "Taqueria Ramirez", hood: "Greenpoint", area: "bk-north", borough: "Brooklyn",
    cuisine: ["mexican"], price: 1, vibe: ["casual", "lively", "fun"], noise: "loud",
    occasions: ["quick-bite", "casual-dinner"], category: "casual", opened: 2021, rating: 4.7,
    standout: true, book: "walk-in",
    blurb: "A tiny CDMX-style counter with the city's most transporting tacos — choriqueso from the trompo, five bucks each.",
    dishes: [
      ["Choriqueso Taco", "Molten, crisp-edged, unmissable."],
      ["Suadero Taco", "Confit-tender brisket."],
      ["Longaniza Taco", "From the gleaming trompo."],
    ],
  },
  {
    id: "los-tacos", name: "Los Tacos No. 1", hood: "Chelsea Market", area: "flatiron-chelsea", borough: "Manhattan",
    cuisine: ["mexican"], price: 1, vibe: ["casual", "lively"], noise: "loud",
    occasions: ["quick-bite", "weekend-lunch"], category: "casual", opened: 2013, rating: 4.7,
    standout: true, book: "walk-in",
    blurb: "Arguably the best taco on the East Coast — adobada carved to order, eaten standing, gone in ninety seconds.",
    dishes: [
      ["Adobada Taco", "Marinated pork, pineapple, perfection."],
      ["Carne Asada Taco", "On a handmade flour tortilla."],
      ["Nopal Taco", "Grilled cactus for the win."],
    ],
  },
  {
    id: "birria-landia", name: "Birria-Landia", hood: "Jackson Heights", area: "queens", borough: "Queens",
    cuisine: ["mexican"], price: 1, vibe: ["casual", "lively"], noise: "moderate",
    occasions: ["quick-bite"], category: "casual", opened: 2019, rating: 4.6,
    standout: false, book: "walk-in",
    blurb: "The truck that started NYC's birria boom — consommé-dunked tacos under the 7 train.",
    dishes: [
      ["Birria Tacos", "Griddled, dripping, dippable."],
      ["Consommé", "Liquid gold on the side."],
      ["Mulitas", "The cheese-glued upgrade."],
    ],
  },
  {
    id: "tatiana", name: "Tatiana", hood: "Lincoln Center", area: "uptown", borough: "Manhattan",
    cuisine: ["caribbean", "american"], price: 3, vibe: ["buzzy", "sceney", "lively"], noise: "loud",
    occasions: ["special-occasion", "date-night", "group-hang"], category: "trendy", opened: 2022, rating: 4.7,
    standout: true, book: "impossible",
    blurb: "Kwame Onwuachi's Afro-Caribbean blockbuster at Lincoln Center — the #1 restaurant in New York by multiple counts.",
    dishes: [
      ["Braised Oxtails", "With rice & peas — the signature."],
      ["Curried Goat Patties", "Flaky, fiery, famous."],
      ["Egusi Dumplings", "Short rib suya, west African soul."],
    ],
  },
  {
    id: "kabawa", name: "Kabawa", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["caribbean"], price: 4, vibe: ["elegant", "buzzy", "intimate"], noise: "moderate",
    occasions: ["special-occasion", "date-night"], category: "new", opened: 2025, rating: 4.6,
    standout: false, book: "tough",
    blurb: "Paul Carmichael's prix-fixe ode to the Caribbean — instantly one of the city's most celebrated new restaurants.",
    dishes: [
      ["Pepperpot", "Deep, dark cassareep magic."],
      ["Conch & Dumplings", "Island soul, fine-dining finish."],
      ["Rum Cart", "A rolling Caribbean library."],
    ],
  },

  // ---------- DELI / CLASSIC CASUAL / PIZZA / BURGERS ----------
  {
    id: "katzs", name: "Katz's Delicatessen", hood: "Lower East Side", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["deli-jewish"], price: 2, vibe: ["old-school", "lively", "casual"], noise: "loud",
    occasions: ["weekend-lunch", "quick-bite", "casual-dinner"], category: "classic", opened: 1888, rating: 4.6,
    standout: true, book: "walk-in",
    blurb: "Since 1888 — hand-carved pastrami, ticket system, neon glow. The delicatessen against which all others are measured.",
    dishes: [
      ["Pastrami on Rye", "Hand-carved, warm, with mustard. The one."],
      ["Half-Sour Pickles", "On every table, as decreed."],
      ["Matzo Ball Soup", "Penicillin in a bowl."],
    ],
  },
  {
    id: "russ-daughters", name: "Russ & Daughters Cafe", hood: "Lower East Side", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["deli-jewish"], price: 2, vibe: ["old-school", "cozy", "casual"], noise: "moderate",
    occasions: ["weekend-lunch", "casual-dinner"], category: "classic", opened: 2014, rating: 4.6,
    standout: false, book: "easy",
    blurb: "The appetizing dynasty's sit-down cafe — smoked fish boards, latkes, and egg creams in a gleaming diner-deco room.",
    dishes: [
      ["The Classic Board", "Gaspé nova, cream cheese, bagel ritual."],
      ["Latkes with Caviar", "Brunch, upgraded."],
      ["Chocolate Egg Cream", "Old New York in a glass."],
    ],
  },
  {
    id: "lucali", name: "Lucali", hood: "Carroll Gardens", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["pizza", "italian"], price: 2, vibe: ["cozy", "old-school", "romantic"], noise: "moderate",
    occasions: ["date-night", "casual-dinner"], category: "classic", opened: 2006, rating: 4.7,
    standout: true, book: "impossible",
    blurb: "Mark Iacono's candlelit pizza shrine — put your name in at 5pm, BYO wine, watch him roll dough with a wine bottle.",
    dishes: [
      ["Plain Pie", "Basil-strewn, thin, iconic."],
      ["Calzone", "Ricotta-heavy half-moon."],
      ["Pepperoni + Peppers Pie", "The connoisseur's build."],
    ],
  },
  {
    id: "lindustrie", name: "L'industrie Pizzeria", hood: "Williamsburg", area: "bk-north", borough: "Brooklyn",
    cuisine: ["pizza"], price: 1, vibe: ["casual", "buzzy", "lively"], noise: "loud",
    occasions: ["quick-bite", "weekend-lunch", "casual-dinner"], category: "trendy", opened: 2017, rating: 4.7,
    standout: true, book: "walk-in",
    blurb: "The line down Devoe Street is for the best slice in the city — burrata-crowned, expertly charred.",
    dishes: [
      ["Burrata Slice", "The one from every food reel."],
      ["Vodka Slice", "Creamy-spicy standard-setter."],
      ["Gelato", "House-made closer while you wait."],
    ],
  },
  {
    id: "ops", name: "Ops", hood: "Bushwick", area: "bk-north", borough: "Brooklyn",
    cuisine: ["pizza"], price: 2, vibe: ["low-key", "cozy", "casual"], noise: "moderate",
    occasions: ["casual-dinner", "date-night"], category: "hidden-gem", opened: 2016, rating: 4.6,
    standout: false, book: "easy",
    blurb: "Naturally leavened Bushwick pies and natural wine — crisp edges, soft centers, deep neighborhood love.",
    dishes: [
      ["Margherita", "Sourdough tang, wood-fired char."],
      ["Seasonal Pie", "Greenmarket-driven toppings."],
      ["Natural Wine", "The parallel menu."],
    ],
  },
  {
    id: "prince-street", name: "Prince Street Pizza", hood: "Nolita", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["pizza"], price: 1, vibe: ["casual", "lively"], noise: "loud",
    occasions: ["quick-bite"], category: "casual", opened: 2012, rating: 4.5,
    standout: false, book: "walk-in",
    blurb: "The pepperoni-cup square that broke the internet — crispy, greasy in the best way, eaten on the sidewalk.",
    dishes: [
      ["Spicy Spring Square", "Curled pepperoni cups, fra diavolo sauce."],
      ["Mercer Street White", "The underrated order."],
      ["Classic Margherita Slice", "For the purists."],
    ],
  },
  {
    id: "joes-pizza", name: "Joe's Pizza", hood: "Greenwich Village", area: "west-village", borough: "Manhattan",
    cuisine: ["pizza"], price: 1, vibe: ["casual", "old-school", "lively"], noise: "loud",
    occasions: ["quick-bite"], category: "casual", opened: 1975, rating: 4.5,
    standout: false, book: "walk-in",
    blurb: "The archetypal New York slice since 1975 — folded, walked, devoured. Spider-Man's old employer.",
    dishes: [
      ["Plain Cheese Slice", "The Platonic ideal."],
      ["Fresh Mozzarella Slice", "The upgrade."],
      ["Sicilian Square", "Thicker, still fast."],
    ],
  },
  {
    id: "mamas-too", name: "Mama's Too", hood: "Upper West Side", area: "uptown", borough: "Manhattan",
    cuisine: ["pizza"], price: 1, vibe: ["casual", "buzzy"], noise: "moderate",
    occasions: ["quick-bite", "weekend-lunch"], category: "trendy", opened: 2017, rating: 4.6,
    standout: false, book: "walk-in",
    blurb: "The UWS slice-joint that modernized the square — caramelized edges, premium toppings, constant line.",
    dishes: [
      ["Angry Nonna", "Vodka-sauce square with chili crisp heat."],
      ["Pepperoni Square", "Crispy-cupped, honey-kissed."],
      ["House Focaccia", "Between-meals move."],
    ],
  },
  {
    id: "superiority-burger", name: "Superiority Burger", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["american"], price: 1, vibe: ["fun", "casual", "buzzy"], noise: "moderate",
    occasions: ["quick-bite", "casual-dinner", "weekend-lunch"], category: "trendy", opened: 2015, rating: 4.5,
    standout: false, book: "walk-in",
    blurb: "Brooks Headley's vegetarian diner — the burger converts carnivores and the gelato line is its own scene.",
    dishes: [
      ["Superiority Burger", "The veggie burger, perfected."],
      ["Sloppy Dave", "Messy, saucy, essential."],
      ["Gelato & Sorbet", "Pastry-chef pedigree showing off."],
    ],
  },
  {
    id: "xian-famous", name: "Xi'an Famous Foods", hood: "Multiple Locations", area: "midtown", borough: "Manhattan",
    cuisine: ["chinese"], price: 1, vibe: ["casual", "lively"], noise: "moderate",
    occasions: ["quick-bite", "weekend-lunch"], category: "casual", opened: 2005, rating: 4.5,
    standout: false, book: "walk-in",
    blurb: "Spicy cumin lamb noodles — hand-ripped, chili-slicked, a New Yorker rite of passage at a dozen locations.",
    dishes: [
      ["Spicy Cumin Lamb Noodles", "The famous hand-ripped biang biang."],
      ["Liang Pi Cold Noodles", "Tingly, tangy, addictive."],
      ["Lamb Burger", "Cumin-spiced pocket of joy."],
    ],
  },
  {
    id: "mamouns", name: "Mamoun's Falafel", hood: "Greenwich Village", area: "west-village", borough: "Manhattan",
    cuisine: ["middle-eastern"], price: 1, vibe: ["casual", "old-school", "lively"], noise: "moderate",
    occasions: ["quick-bite"], category: "casual", opened: 1971, rating: 4.3,
    standout: false, book: "walk-in",
    blurb: "Falafel at 3am since 1971 — the MacDougal Street constant that outlasted every trend.",
    dishes: [
      ["Falafel Sandwich", "Crisp, herby, a few bucks."],
      ["Shawarma", "Late-night fuel."],
      ["Baklava", "Sticky-sweet closer."],
    ],
  },

  // ---------- SCENE / NEW WAVE / WINE-BAR ENERGY ----------
  {
    id: "jeans", name: "Jean's", hood: "NoHo", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["american", "french"], price: 3, vibe: ["sceney", "fun", "buzzy"], noise: "loud",
    occasions: ["date-night", "drinks-and-snacks", "group-hang"], category: "trendy", opened: 2023, rating: 4.3,
    standout: false, book: "impossible",
    blurb: "Dinner upstairs, dancing downstairs — the NoHo spot where the it-crowd actually goes.",
    dishes: [
      ["Chicken Milanese", "The table's shared anchor."],
      ["Caviar Martini Service", "Why not both."],
      ["Late-Night Disco", "Technically not a dish. Still essential."],
    ],
  },
  {
    id: "libertine", name: "Libertine", hood: "West Village", area: "west-village", borough: "Manhattan",
    cuisine: ["french"], price: 3, vibe: ["intimate", "cozy", "buzzy"], noise: "moderate",
    occasions: ["date-night", "casual-dinner"], category: "trendy", opened: 2022, rating: 4.5,
    standout: false, book: "tough",
    blurb: "A tiny, deeply personal West Village bistro — French classics with soul and a killer chicken liver mousse.",
    dishes: [
      ["Chicken Liver Mousse", "Under a port gelée, with warm bread."],
      ["Steak au Poivre", "Bistro benchmark."],
      ["Îles Flottantes", "Retro and proud."],
    ],
  },
  {
    id: "claud", name: "Claud", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["french", "american"], price: 3, vibe: ["intimate", "elegant", "buzzy"], noise: "moderate",
    occasions: ["date-night", "special-occasion"], category: "trendy", opened: 2022, rating: 4.6,
    standout: false, book: "tough",
    blurb: "A basement wine-bar-restaurant that earned instant-classic status — precise cooking, killer list, zero stuffiness.",
    dishes: [
      ["Duck au Poivre", "For two, burnished."],
      ["Fried Rabbit", "The surprise favorite."],
      ["Chocolate Cake", "Simple name, perfect execution."],
    ],
  },
  {
    id: "penny-sister-wildair", name: "Wildair", hood: "Lower East Side", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["american", "french"], price: 3, vibe: ["low-key", "intimate", "buzzy"], noise: "moderate",
    occasions: ["date-night", "drinks-and-snacks"], category: "classic", opened: 2015, rating: 4.6,
    standout: false, book: "tough",
    blurb: "The LES natural-wine pioneer — beef tartare, fried squid, and bottles you'll argue about happily.",
    dishes: [
      ["Beef & Horseradish Tartare", "On the menu since day one, untouchable."],
      ["Fried Squid", "With squid-ink aioli."],
      ["Chocolate Soufflé Cookie", "Cult dessert."],
    ],
  },
  {
    id: "foul-witch", name: "Foul Witch", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["intimate", "low-key", "sceney"], noise: "moderate",
    occasions: ["date-night"], category: "trendy", opened: 2023, rating: 4.5,
    standout: false, book: "tough",
    blurb: "The Roberta's team's moody East Village experiment — offal-friendly Italian with a cellar-cool crowd.",
    dishes: [
      ["Ravioli with 'Nduja", "Heat wrapped in silk."],
      ["Roasted Duck", "Dry-aged, dramatic."],
      ["Tripe alla Romana", "For the brave, rewarded."],
    ],
  },
  {
    id: "bad-roman", name: "Bad Roman", hood: "Columbus Circle", area: "midtown", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["fun", "sceney", "grand"], noise: "loud",
    occasions: ["group-hang", "special-occasion", "date-night"], category: "trendy", opened: 2023, rating: 4.4,
    standout: false, book: "tough",
    blurb: "Quality Branded's maximalist Italian playground above Columbus Circle — over-the-top and knows it.",
    dishes: [
      ["Pizzette alla Vodka", "Party-starter."],
      ["Lobster Fra Diavolo", "Theatrical heat."],
      ["Giant Meatball", "As advertised."],
    ],
  },
  {
    id: "monkey-bar", name: "Monkey Bar", hood: "Midtown", area: "midtown", borough: "Manhattan",
    cuisine: ["american"], price: 3, vibe: ["old-school", "sceney", "elegant"], noise: "moderate",
    occasions: ["date-night", "drinks-and-snacks", "special-occasion"], category: "trendy", opened: 2023, rating: 4.4,
    standout: false, book: "tough",
    blurb: "The storied 1936 room revived — murals, martinis, and a clubby crowd back in Midtown's coolest booths.",
    dishes: [
      ["Martini Service", "Ice-cold, properly stirred."],
      ["Steak Tartare", "Prepared with ceremony."],
      ["Chicken Paillard", "The ladies-who-lunch legend, back."],
    ],
  },
  {
    id: "gigis", name: "Gigi's", hood: "Greenpoint", area: "bk-north", borough: "Brooklyn",
    cuisine: ["american", "french"], price: 2, vibe: ["low-key", "cozy", "casual"], noise: "moderate",
    occasions: ["casual-dinner", "weekend-lunch"], category: "new", opened: 2026, rating: 4.3,
    standout: false, book: "walk-in",
    blurb: "A low-key Greenpoint rotisserie-chicken spot with a natural wine list — new-school comfort, zero pretense.",
    dishes: [
      ["Rotisserie Half Chicken", "Drippings-basted, golden."],
      ["Chicken Fat Potatoes", "Exactly what they sound like."],
      ["Natural Wine Pours", "The reason to linger."],
    ],
  },
  {
    id: "frevo", name: "Frevo", hood: "Greenwich Village", area: "west-village", borough: "Manhattan",
    cuisine: ["french", "american"], price: 4, vibe: ["intimate", "elegant", "grand"], noise: "quiet",
    occasions: ["special-occasion"], category: "splurge", opened: 2024, rating: 4.7,
    standout: true, book: "tough",
    blurb: "A Michelin-starred tasting counter hidden behind an art gallery's swinging painting — theatrical and precise.",
    dishes: [
      ["Tasting Menu", "French technique, gallery-level plating."],
      ["Brioche Course", "Butter as art form."],
      ["Caviar Opener", "Sets the tone immediately."],
    ],
  },
  {
    id: "le-bernardin", name: "Le Bernardin", hood: "Midtown", area: "midtown", borough: "Manhattan",
    cuisine: ["french", "seafood"], price: 4, vibe: ["elegant", "grand", "quiet"], noise: "quiet",
    occasions: ["special-occasion"], category: "splurge", opened: 1986, rating: 4.9,
    standout: true, book: "tough",
    blurb: "Eric Ripert's three-Michelin-star seafood temple — nearly four decades at the absolute summit.",
    dishes: [
      ["Lacquered Lobster", "Precision incarnate."],
      ["Tuna-Foie Layers", "The famous thin-pounded marriage."],
      ["Egg", "The chocolate one. Order it."],
    ],
  },
  {
    id: "gramercy-tavern", name: "Gramercy Tavern", hood: "Gramercy", area: "flatiron-chelsea", borough: "Manhattan",
    cuisine: ["american"], price: 4, vibe: ["elegant", "cozy", "grand"], noise: "moderate",
    occasions: ["special-occasion", "date-night"], category: "classic", opened: 1994, rating: 4.7,
    standout: true, book: "tough",
    blurb: "Danny Meyer's flagship of American hospitality — the tavern room walk-in remains one of NYC's great moves.",
    dishes: [
      ["Tavern Burger", "In the walk-in front room."],
      ["Roasted Chicken for Two", "Greenmarket perfection."],
      ["Seasonal Tasting", "The full dining-room experience."],
    ],
  },
  {
    id: "bungalow", name: "Bungalow", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["indian"], price: 3, vibe: ["sceney", "buzzy", "elegant"], noise: "loud",
    occasions: ["date-night", "special-occasion", "group-hang"], category: "new", opened: 2024, rating: 4.5,
    standout: false, book: "impossible",
    blurb: "Vikas Khanna's instantly-mobbed East Village stunner — nostalgic Indian cooking in a jewel-box room.",
    dishes: [
      ["Dahi Kebab", "Yogurt kebabs that melt."],
      ["Jackfruit Kofta", "Rich, layered, meat-free."],
      ["Daulat Ki Chaat", "A cloud of saffron milk foam."],
    ],
  },
  {
    id: "papa-san", name: "Papa San", hood: "Hudson Yards Area", area: "midtown", borough: "Manhattan",
    cuisine: ["peruvian", "japanese"], price: 3, vibe: ["buzzy", "elegant", "lively"], noise: "loud",
    occasions: ["date-night", "group-hang"], category: "new", opened: 2024, rating: 4.4,
    standout: false, book: "tough",
    blurb: "Nikkei izakaya energy from the Llama Group — ceviches and robata over a roaring West Side room.",
    dishes: [
      ["Ceviche Mixto", "Leche de tigre with a kick."],
      ["Robata Skewers", "Charcoal-fired lineup."],
      ["Pisco Highballs", "The house handshake."],
    ],
  },
  {
    id: "adda", name: "Adda", hood: "East Village", area: "east-village", borough: "Manhattan",
    cuisine: ["indian"], price: 2, vibe: ["lively", "casual", "buzzy"], noise: "loud",
    occasions: ["casual-dinner", "group-hang"], category: "trendy", opened: 2018, rating: 4.5,
    standout: false, book: "easy",
    blurb: "The 'canteen' that proved regional Indian could thrill — now relocated to the East Village and still electric.",
    dishes: [
      ["Lucknow Dum Biryani", "Sealed pot, big reveal."],
      ["Bheja Fry", "Goat brains for the adventurous."],
      ["Tandoori Gobi", "Char-kissed cauliflower."],
    ],
  },
  {
    id: "kochi", name: "Kochi", hood: "Hell's Kitchen", area: "midtown", borough: "Manhattan",
    cuisine: ["korean"], price: 3, vibe: ["intimate", "elegant", "low-key"], noise: "moderate",
    occasions: ["date-night", "special-occasion"], category: "hidden-gem", opened: 2019, rating: 4.6,
    standout: false, book: "easy",
    blurb: "A Michelin-starred skewer-tasting in Hell's Kitchen that somehow stays under the radar — nine courses of quiet brilliance.",
    dishes: [
      ["Skewer Tasting", "Nine courses on sticks, royal-court style."],
      ["Chilled Somyeon", "Palate-cleansing perfection."],
      ["Hanwoo Course", "When available, unmissable."],
    ],
  },
  {
    id: "thai-diner", name: "Thai Diner", hood: "Nolita", area: "soho-nolita", borough: "Manhattan",
    cuisine: ["thai", "american"], price: 2, vibe: ["fun", "buzzy", "casual"], noise: "loud",
    occasions: ["weekend-lunch", "casual-dinner", "group-hang"], category: "trendy", opened: 2020, rating: 4.5,
    standout: false, book: "tough",
    blurb: "Thai comfort food through a diner lens — breakfast all day, disco fries gone massaman, endless charm.",
    dishes: [
      ["Thai Disco Fries", "Massaman gravy, crispy shallots."],
      ["Khao Soi", "Golden curry noodles."],
      ["Coconut Sundae", "In a young coconut."],
    ],
  },
  {
    id: "dhom", name: "Dishoom", hood: "NoMad", area: "flatiron-chelsea", borough: "Manhattan",
    cuisine: ["indian"], price: 2, vibe: ["grand", "buzzy", "lively"], noise: "loud",
    occasions: ["casual-dinner", "group-hang", "weekend-lunch"], category: "new", opened: 2026, rating: 4.5,
    standout: false, book: "tough",
    blurb: "London's beloved Bombay-café institution makes its long-awaited US landing — bacon naan rolls and all.",
    dishes: [
      ["Bacon Naan Roll", "The London legend, stateside."],
      ["House Black Daal", "24-hour simmered silk."],
      ["Chicken Ruby", "Creamy, spiced, essential."],
    ],
  },
  {
    id: "clover-hill", name: "Clover Hill", hood: "Brooklyn Heights", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["american", "french"], price: 4, vibe: ["intimate", "elegant", "romantic"], noise: "quiet",
    occasions: ["special-occasion", "date-night"], category: "hidden-gem", opened: 2019, rating: 4.6,
    standout: false, book: "tough",
    blurb: "A tiny Michelin-starred Brooklyn Heights gem — hyper-seasonal tasting menus in a room the size of a living room.",
    dishes: [
      ["Seasonal Tasting", "Greenmarket, elevated to poetry."],
      ["Bread Course", "Worth the trip alone."],
      ["Duck for Two", "When it appears, say yes."],
    ],
  },
  {
    id: "leland", name: "Leland Eating & Drinking House", hood: "Prospect Heights", area: "bk-brownstone", borough: "Brooklyn",
    cuisine: ["american"], price: 2, vibe: ["cozy", "low-key", "lively"], noise: "moderate",
    occasions: ["casual-dinner", "weekend-lunch", "date-night"], category: "hidden-gem", opened: 2021, rating: 4.5,
    standout: false, book: "easy",
    blurb: "A warm, wood-lined neighborhood spot doing quietly excellent things with ducks and sourdough.",
    dishes: [
      ["Dry-Aged Duck", "The house specialty."],
      ["Sourdough & Cultured Butter", "Bakery-grade."],
      ["Seasonal Vegetables", "Simple, never boring."],
    ],
  },
  {
    id: "zaab-zaab", name: "Zaab Zaab", hood: "Elmhurst", area: "queens", borough: "Queens",
    cuisine: ["thai"], price: 2, vibe: ["casual", "lively", "fun"], noise: "moderate",
    occasions: ["casual-dinner", "group-hang", "weekend-lunch"], category: "hidden-gem", opened: 2022, rating: 4.6,
    standout: false, book: "easy",
    blurb: "Isan Thai in Elmhurst with heat that means it — duck larb worth crossing boroughs for.",
    dishes: [
      ["Duck Larb", "Fiery, funky, definitive."],
      ["Som Tum Poo", "Papaya salad with black crab."],
      ["Grilled Pork Neck", "Char and jaew dip."],
    ],
  },
  {
    id: "casa-enrique", name: "Casa Enrique", hood: "Long Island City", area: "queens", borough: "Queens",
    cuisine: ["mexican"], price: 3, vibe: ["low-key", "cozy", "lively"], noise: "moderate",
    occasions: ["date-night", "casual-dinner"], category: "classic", opened: 2012, rating: 4.6,
    standout: false, book: "tough",
    blurb: "The Michelin-starred Chiapas kitchen in LIC — mole de piaxtla that's worth every 7-train stop.",
    dishes: [
      ["Mole de Piaxtla", "The starred chicken mole."],
      ["Cochinita Pibil", "Banana-leaf braised."],
      ["Pastel Tres Leches", "Soaked, not soggy."],
    ],
  },
  {
    id: "sushi-on-me", name: "Sushi on Me", hood: "Jackson Heights", area: "queens", borough: "Queens",
    cuisine: ["japanese"], price: 3, vibe: ["fun", "lively", "casual"], noise: "loud",
    occasions: ["group-hang", "special-occasion"], category: "trendy", opened: 2022, rating: 4.4,
    standout: false, book: "tough",
    blurb: "A BYOB omakase party in a Jackson Heights basement — chefs dancing, sake pouring, torched everything.",
    dishes: [
      ["Party Omakase", "20+ pieces with a soundtrack."],
      ["Torched Wagyu Nigiri", "Blowtorch theater."],
      ["A5 Finale", "The mic-drop bite."],
    ],
  },
  {
    id: "kings-co-imperial", name: "Kings Co Imperial", hood: "Williamsburg", area: "bk-north", borough: "Brooklyn",
    cuisine: ["chinese"], price: 2, vibe: ["casual", "cozy", "fun"], noise: "moderate",
    occasions: ["casual-dinner", "group-hang"], category: "hidden-gem", opened: 2015, rating: 4.4,
    standout: false, book: "easy",
    blurb: "Sichuan-leaning Chinese with backyard seating and dan dan noodles that hit every time.",
    dishes: [
      ["Dan Dan Noodles", "Numbing, nutty, essential."],
      ["Mouthwatering Chicken", "Chili-oil bath."],
      ["Shrimp Toast", "Crackly, retro, right."],
    ],
  },
  {
    id: "lucciolas", name: "Lucciola", hood: "Upper West Side", area: "uptown", borough: "Manhattan",
    cuisine: ["italian"], price: 3, vibe: ["romantic", "intimate", "low-key"], noise: "quiet",
    occasions: ["date-night"], category: "hidden-gem", opened: 2017, rating: 4.5,
    standout: false, book: "easy",
    blurb: "A candlelit Bolognese hideaway on the UWS — handmade tagliatelle and genuine warmth, no scene required.",
    dishes: [
      ["Tagliatelle al Ragù", "Bologna-certified."],
      ["Tortellini in Brodo", "Nonna's medicine."],
      ["Tiramisu", "Classic, cloud-light."],
    ],
  },
  {
    id: "tha-phraya", name: "Tha Phraya", hood: "Bushwick", area: "bk-north", borough: "Brooklyn",
    cuisine: ["thai"], price: 2, vibe: ["low-key", "casual", "cozy"], noise: "quiet",
    occasions: ["casual-dinner", "quick-bite"], category: "new", opened: 2025, rating: 4.4,
    standout: false, book: "walk-in",
    blurb: "A quietly excellent new Bushwick Thai spot the neighborhood is trying to keep secret.",
    dishes: [
      ["Boat Noodles", "Rich, dark, herbal broth."],
      ["Crab Fried Rice", "Generous and golden."],
      ["Pad Kra Pao", "Holy basil heat, fried egg."],
    ],
  },
  {
    id: "el-quinto-pino", name: "El Quinto Pino", hood: "Chelsea", area: "flatiron-chelsea", borough: "Manhattan",
    cuisine: ["spanish"], price: 2, vibe: ["intimate", "cozy", "low-key"], noise: "moderate",
    occasions: ["drinks-and-snacks", "date-night"], category: "hidden-gem", opened: 2007, rating: 4.4,
    standout: false, book: "easy",
    blurb: "A sliver of a Chelsea tapas bar famous for one perfect sandwich: the uni panino.",
    dishes: [
      ["Uni Panino", "Sea urchin, mustard oil, ficelle. Famous."],
      ["Patatas Bravas", "Crisp-edged classic."],
      ["Sherry List", "Deep and loving."],
    ],
  },
  {
    id: "ernestos", name: "Ernesto's", hood: "Lower East Side", area: "les-chinatown", borough: "Manhattan",
    cuisine: ["spanish"], price: 3, vibe: ["elegant", "buzzy", "lively"], noise: "moderate",
    occasions: ["date-night", "group-hang"], category: "trendy", opened: 2020, rating: 4.5,
    standout: false, book: "easy",
    blurb: "Basque cooking on the LES — txuleta steak, tortilla española, and pintxos-bar energy.",
    dishes: [
      ["Tortilla Española", "Custardy center, cult status."],
      ["Txuleta", "Aged Basque-style ribeye."],
      ["Gilda Skewers", "Anchovy-olive-pepper snap."],
    ],
  },
];

// Curated "if you liked X, the connective tissue is Y" hints the engine can surface.
const TASTE_BRIDGES = {
  "handmade-pasta": ["lilia", "misi", "rezdora", "via-carota", "i-sodi", "lartusi", "roscioli", "lucciolas", "foul-witch"],
  "red-sauce-glamour": ["carbone", "torrisi", "don-angie", "emilios-ballato", "bad-roman"],
  "townhouse-romance": ["4-charles", "chez-fifi", "i-sodi", "lucali", "clover-hill", "frevo", "lucciolas"],
  "old-new-york": ["keens", "peter-luger", "gage-tollner", "katzs", "bamontes", "minetta", "le-veau-dor", "monkey-bar", "emilios-ballato"],
  "scene-and-be-seen": ["carbone", "corner-store", "jeans", "polo-bar", "cote", "oresh", "jeans", "chez-fifi", "monkey-bar"],
  "regional-spice": ["semma", "dhamaka", "masalawala", "adda", "ugly-baby", "zaab-zaab", "xian-famous", "pangat"],
  "raw-bar-cool": ["penny", "cervos", "penny-sister-wildair", "smithereens", "balthazar"],
  "tasting-counter-art": ["atomix", "sushi-noz", "frevo", "kochi", "corima", "ikigai", "kabawa", "clover-hill"],
  "wood-fire-and-smoke": ["oxomoco", "oresh", "laser-wolf", "shukette", "ops", "il-leone"],
  "counter-legend": ["taqueria-ramirez", "los-tacos", "lindustrie", "shu-jiao", "katzs", "joes-pizza", "xian-famous"],
  "natural-wine-energy": ["penny-sister-wildair", "cervos", "claud", "ops", "gigis", "frenchette", "cafe-mars"],
};

/* ------------------------------------------------------------------ *
 * Neighborhoods — real, distinct NYC neighborhoods grouped by zone.
 * Upper East Side, Upper West Side, and Harlem are deliberately separate.
 * ------------------------------------------------------------------ */

const ZONES = [
  { id: "downtown", name: "Downtown Manhattan" },
  { id: "midtown", name: "Midtown Manhattan" },
  { id: "uptown", name: "Uptown Manhattan" },
  { id: "brooklyn", name: "Brooklyn" },
  { id: "queens", name: "Queens" },
];

const NEIGHBORHOODS = {
  "west-village":      { name: "West Village", zone: "downtown" },
  "greenwich-village": { name: "Greenwich Village", zone: "downtown" },
  "east-village":      { name: "East Village", zone: "downtown" },
  "noho":             { name: "NoHo", zone: "downtown" },
  "soho":             { name: "SoHo", zone: "downtown" },
  "nolita":           { name: "Nolita", zone: "downtown" },
  "lower-east-side":  { name: "Lower East Side", zone: "downtown" },
  "chinatown":        { name: "Chinatown", zone: "downtown" },
  "two-bridges":      { name: "Two Bridges", zone: "downtown" },
  "tribeca":          { name: "Tribeca", zone: "downtown" },
  "flatiron":         { name: "Flatiron", zone: "midtown" },
  "nomad":            { name: "NoMad", zone: "midtown" },
  "chelsea":          { name: "Chelsea", zone: "midtown" },
  "gramercy":         { name: "Gramercy", zone: "midtown" },
  "midtown":          { name: "Midtown", zone: "midtown" },
  "midtown-east":     { name: "Midtown East", zone: "midtown" },
  "hells-kitchen":    { name: "Hell's Kitchen", zone: "midtown" },
  "upper-east-side":  { name: "Upper East Side", zone: "uptown" },
  "upper-west-side":  { name: "Upper West Side", zone: "uptown" },
  "harlem":           { name: "Harlem", zone: "uptown" },
  "williamsburg":     { name: "Williamsburg", zone: "brooklyn" },
  "greenpoint":       { name: "Greenpoint", zone: "brooklyn" },
  "bushwick":         { name: "Bushwick", zone: "brooklyn" },
  "fort-greene":      { name: "Fort Greene", zone: "brooklyn" },
  "park-slope":       { name: "Park Slope", zone: "brooklyn" },
  "carroll-gardens":  { name: "Carroll Gardens", zone: "brooklyn" },
  "gowanus":          { name: "Gowanus", zone: "brooklyn" },
  "prospect-heights": { name: "Prospect Heights", zone: "brooklyn" },
  "downtown-brooklyn":{ name: "Downtown Brooklyn", zone: "brooklyn" },
  "brooklyn-heights": { name: "Brooklyn Heights", zone: "brooklyn" },
  "long-island-city": { name: "Long Island City", zone: "queens" },
  "jackson-heights":  { name: "Jackson Heights", zone: "queens" },
  "elmhurst":         { name: "Elmhurst", zone: "queens" },
  "multiple":         { name: "Multiple locations", zone: "downtown" },
};

// Map each restaurant's free-text hood onto a canonical neighborhood id.
const HOOD_TO_NEIGHBORHOOD = {
  "West Village": "west-village",
  "Greenwich Village": "greenwich-village",
  "East Village": "east-village",
  "NoHo": "noho",
  "SoHo": "soho",
  "Nolita": "nolita",
  "Lower East Side": "lower-east-side",
  "Chinatown": "chinatown",
  "Two Bridges": "two-bridges",
  "Tribeca": "tribeca",
  "Flatiron": "flatiron",
  "NoMad": "nomad",
  "Chelsea": "chelsea",
  "Chelsea Market": "chelsea",
  "Gramercy": "gramercy",
  "Midtown": "midtown",
  "Midtown East": "midtown-east",
  "Rockefeller Center": "midtown",
  "Columbus Circle": "midtown",
  "Hudson Yards Area": "chelsea",
  "Hell's Kitchen": "hells-kitchen",
  "Upper East Side": "upper-east-side",
  "Upper West Side": "upper-west-side",
  "Lincoln Center": "upper-west-side",
  "Harlem": "harlem",
  "Williamsburg": "williamsburg",
  "Greenpoint": "greenpoint",
  "Bushwick": "bushwick",
  "Fort Greene": "fort-greene",
  "Park Slope": "park-slope",
  "Carroll Gardens": "carroll-gardens",
  "Gowanus": "gowanus",
  "Prospect Heights": "prospect-heights",
  "Downtown Brooklyn": "downtown-brooklyn",
  "Brooklyn Heights": "brooklyn-heights",
  "Long Island City": "long-island-city",
  "Jackson Heights": "jackson-heights",
  "Elmhurst": "elmhurst",
  "Multiple Locations": "multiple",
};

// Normalize every restaurant onto its precise neighborhood.
RESTAURANTS.forEach((r) => {
  r.area = HOOD_TO_NEIGHBORHOOD[r.hood] || r.area;
});

function neighborhoodName(id) {
  return (NEIGHBORHOODS[id] && NEIGHBORHOODS[id].name) || id;
}

// Neighborhoods that actually have at least one restaurant, grouped by zone —
// so the picker only ever offers places we can actually recommend.
function neighborhoodsByZone() {
  const counts = {};
  RESTAURANTS.forEach((r) => { if (r.area !== "multiple") counts[r.area] = (counts[r.area] || 0) + 1; });
  return ZONES.map((z) => ({
    zone: z,
    hoods: Object.keys(NEIGHBORHOODS)
      .filter((id) => NEIGHBORHOODS[id].zone === z.id && counts[id])
      .map((id) => ({ id, name: NEIGHBORHOODS[id].name, count: counts[id] })),
  })).filter((g) => g.hoods.length);
}

/* ------------------------------------------------------------------ *
 * Dietary accommodation. Filterable diets (veg/vegan/gf/pescatarian)
 * are inferred from cuisine with per-restaurant overrides; halal/kosher
 * are advisory (we flag "confirm when booking" rather than guess).
 * ------------------------------------------------------------------ */

const DIET_LABELS = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  "gluten-free": "Gluten-free",
  pescatarian: "Pescatarian",
  halal: "Halal",
  kosher: "Kosher",
};

// Diets that can be reliably filtered vs. those we only flag.
const FILTERABLE_DIETS = { vegetarian: "veg", vegan: "vegan", "gluten-free": "gf", pescatarian: "pesc" };
const ADVISORY_DIETS = ["halal", "kosher"];

// What each cuisine can comfortably accommodate.
const DIET_RULES = {
  italian:          ["veg", "pesc"],
  pizza:            ["veg", "pesc"],
  french:           ["veg", "pesc"],
  american:         ["veg", "gf", "pesc"],
  steakhouse:       ["gf"],
  japanese:         ["veg", "gf", "pesc"],
  korean:           ["veg", "gf", "pesc"],
  chinese:          ["veg", "vegan", "pesc"],
  thai:             ["veg", "vegan", "gf", "pesc"],
  mexican:          ["veg", "vegan", "gf", "pesc"],
  indian:           ["veg", "vegan", "gf", "pesc"],
  mediterranean:    ["veg", "vegan", "gf", "pesc"],
  "middle-eastern": ["veg", "vegan", "gf", "pesc"],
  caribbean:        ["veg", "gf", "pesc"],
  peruvian:         ["veg", "gf", "pesc"],
  seafood:          ["gf", "pesc"],
  "deli-jewish":    ["veg", "pesc"],
  spanish:          ["veg", "gf", "pesc"],
  british:          ["veg", "pesc"],
};

// Restaurant-specific corrections where the cuisine rule is wrong.
const DIET_OVERRIDES = {
  "superiority-burger": ["veg", "vegan", "pesc"], // fully vegetarian diner
  "el-quinto-pino": ["veg", "pesc"],              // uni panino spot, limited gf
};

const HALAL_KNOWN = ["mamouns"]; // conservatively confirmed halal-friendly

function dietTags(r) {
  if (DIET_OVERRIDES[r.id]) return new Set(DIET_OVERRIDES[r.id]);
  const set = new Set();
  r.cuisine.forEach((c) => (DIET_RULES[c] || []).forEach((d) => set.add(d)));
  return set;
}

// Does this restaurant satisfy every filterable diet the user selected?
function servesDiets(r, diets) {
  if (!diets || !diets.length) return true;
  const tags = dietTags(r);
  return diets.every((d) => {
    const code = FILTERABLE_DIETS[d];
    if (!code) return true;              // advisory diets never filter out
    if (code === "veg" && HALAL_KNOWN.includes(r.id)) return true;
    return tags.has(code);
  });
}

// Advisory diets the user picked that we can't verify — surfaced as a caution.
function advisoryFlags(r, diets) {
  if (!diets) return [];
  return diets.filter((d) => ADVISORY_DIETS.includes(d) && !(d === "halal" && HALAL_KNOWN.includes(r.id)));
}
