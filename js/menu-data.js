// Carte du Sushi Grill — Marolles-en-Brie
// Source : e-Menu Fidyo du restaurant. Prix en euros.
const U = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

window.MENU = [
  {
    id: "menus", title: "Menus", jp: "定食",
    note: "Plateaux composés. Le détail de chaque menu est donné sur place ou au comptoir.",
    img: U("photo-1540648639573-8c848de23f0a"),
    items: [
      ["M1", "Menu 1", 14.5], ["M2", "Menu 2", 14.9], ["M3", "Menu 3", 13.9], ["M4", "Menu 4", 12.9],
      ["M5", "Menu 5", 18.0], ["M6", "Menu 6", 12.9], ["M7", "Menu 7", 9.5], ["M8", "Menu 8", 11.9],
      ["M9", "Menu 9", 15.5], ["M10", "Menu 10", 9.9], ["M11", "Menu 11", 16.9], ["M12", "Menu 12", 11.5]
    ]
  },
  {
    id: "maki", title: "Maki", jp: "巻き", note: "Prix à la pièce.",
    img: U("photo-1580822184713-fc5400e7fe10"),
    items: [
      ["C0", "Maki concombre", 1.2], ["C1", "Maki saumon", 1.2], ["C2", "Maki thon", 1.2],
      ["C3", "Maki cheese", 1.2], ["C4", "Futo maki", 2.5]
    ]
  },
  {
    id: "california", title: "California maki", jp: "カリフォルニア", note: "Prix à la pièce.",
    img: U("photo-1582450871972-ab5ca641643d"),
    items: [
      ["C5", "Oignon croustillant, concombre, avocat, cheese", 1.7],
      ["C6", "Thon cuit, avocat, sésame", 1.8],
      ["C7", "Saumon, avocat, sésame", 1.8],
      ["C8", "Surimi, sésame", 1.7],
      ["C9", "Cheese, avocat, sésame", 1.7],
      ["C10", "Floride : saumon, cheese, avocat", 1.9],
      ["C12", "Crevette, cheese, surimi, avocat", 2.0],
      ["C13", "California royal saumon cheese", 2.0],
      ["C14", "California royal saumon avocat", 2.0],
      ["C16", "Tempura crevette, sésame", 2.5],
      ["C18", "Œufs de saumon, cheese, concombre, foie gras, avocat, saumon", 2.5],
      ["C19", "California fumé : saumon, foie gras, avocat, cheese", 2.5]
    ]
  },
  {
    id: "printemps", title: "Printemps maki", jp: "春巻き", note: "Roulé dans une galette de riz.",
    img: U("photo-1611143669185-af224c5e3252"),
    items: [["C22", "Printemps maki saumon, avocat, sésame, menthe", 2.0]]
  },
  {
    id: "sushi", title: "Sushi", jp: "寿司", note: "Prix à la pièce.",
    img: U("photo-1563612116625-3012372fccce"),
    items: [
      ["S1", "Sushi saumon", 3.0], ["S2", "Sushi saumon grillé", 3.0], ["S4", "Sushi crevette", 3.2],
      ["S5", "Sushi maquereau", 3.0], ["S7", "Sushi saumon avocat", 3.2], ["R1", "Sushi daurade", 3.5],
      ["R3", "Sushi thon", 3.5], ["R5", "Sushi œufs de saumon", 4.5]
    ]
  },
  {
    id: "sashimi", title: "Sashimi, tartare & chirashi", jp: "刺身",
    img: U("photo-1562802378-063ec186a863"),
    items: [
      ["C23", "Sashimi saumon", 4.5], ["C24", "Sashimi thon", 6.0],
      ["C21", "Tartare de saumon", 5.0], ["R7", "Chirashi saumon avocat", 9.5]
    ]
  },
  {
    id: "temaki", title: "Temaki", jp: "手巻き", note: "Cornet d'algue garni à la main.",
    img: U("photo-1615361200141-f45040f367be"),
    items: [["C20", "Temaki saumon", 2.9]]
  },
  {
    id: "yakitori", title: "Yakitori", jp: "焼き鳥", note: "Brochettes grillées.",
    img: U("photo-1598514983318-2f64f8f4796c"),
    items: [
      ["Y1", "Bœuf", 3.8], ["Y2", "Saumon", 3.8], ["Y3", "Bœuf au fromage", 3.8],
      ["Y4", "Poulet", 3.0], ["Y5", "Boulettes de poulet", 3.0], ["Y6", "Ailes de poulet", 3.0],
      ["Y7", "Champignons", 3.0], ["Y8", "Courgettes", 3.0]
    ]
  },
  {
    id: "entrees", title: "Entrées & hors-d'œuvre", jp: "前菜",
    img: U("photo-1534422298391-e4f8c172dddb"),
    items: [
      ["E1", "Riz nature", 2.0], ["E2", "Soupe miso", 2.0], ["E3", "Salade", 2.0],
      ["E4", "Salade d'algues", 2.5], ["E5", "Bouchées de porc à la vapeur", 2.0],
      ["E6", "Raviolis de crevettes à la vapeur", 2.0], ["E7", "Rouleau de printemps", 1.3],
      ["E8", "Nems au poulet", 2.3], ["E9", "Raviolis grillés au porc", 2.2],
      ["E10", "Beignets de calamars", 1.0], ["E11", "Beignets de crevettes", 1.9],
      ["E12", "Samoussa", 2.3], ["E13", "Beignets maki", 1.7], ["E14", "Frites", 1.8],
      ["E15", "Beignets de pince de crabe", 1.8], ["E16", "Beignets d'ailes de poulet", 1.8],
      ["E17", "Tempura crevette", 3.5]
    ]
  },
  {
    id: "bobun", title: "Bo bun", jp: "ブン", img: U("photo-1631709497146-a239ef373cf1"),
    items: [["K1", "Bo bun", 10.9]]
  },
  {
    id: "plats", title: "Plats chauds", jp: "温菜", img: U("photo-1585032226651-759b368d7246"),
    items: [
      ["P1", "Nouilles sautées", 4.0], ["P2", "Riz cantonais", 4.0],
      ["P3", "Canard laqué", 8.0], ["P4", "Crevettes sautées au sel et poivre", 9.0]
    ]
  },
  {
    id: "wok", title: "Wok", jp: "中華鍋", note: "Sauté minute au wok.",
    img: U("photo-1626804475297-41608ea09aeb"),
    items: [
      ["1A", "Bœuf aux oignons", 8.0], ["1D", "Bœuf au basilic thaïlandais", 8.0],
      ["2A", "Poulet sauce aigre-douce", 6.5], ["2D", "Poulet basilic thaïlandais", 6.5],
      ["2G", "Poulet croustillant, sauce du chef", 6.5], ["3B", "Crevettes sauce d'huître", 8.0],
      ["4D", "Poisson basilic thaïlandais", 8.0], ["5B", "Calamars sauce d'huître", 8.0],
      ["6D", "Fruits de mer au basilic thaïlandais", 8.0]
    ]
  },
  {
    id: "soir", title: "Grill — servi uniquement le soir", jp: "グリル",
    note: "Cuisson à la plancha devant vous, chaque soir.", evening: true,
    img: U("photo-1574484284002-952d92456975"),
    items: [
      ["G1", "Saumon grillé", 8.0], ["G2", "Travers d'agneau", 8.0], ["G3", "Ailes de poulet", 5.0],
      ["G4", "Gambas", 8.0], ["G5", "Thon", 5.0], ["G6", "Bœuf", 8.0],
      ["R4", "Sushi daurade grillée", 3.0], ["R8", "Anguille tempura, crevette, cheese", 3.0],
      ["R9", "Maki neige saumon", 1.8], ["R11", "Raviolis japonais au poulet", 2.0]
    ]
  },
  {
    id: "desserts", title: "Desserts", jp: "甘味", img: "img/mochi.svg",
    items: [
      ["", "Litchis au sirop", 3.0], ["", "Perles de coco", 3.0], ["", "Gingembre confit", 3.0],
      ["", "Nougats", 3.0], ["", "Mochis glacés (2 pièces)", 5.5]
    ]
  },
  {
    id: "boissons", title: "Boissons & bières", jp: "飲み物",
    note: "À emporter : une boisson offerte dès 30 € d'achat.",
    img: U("photo-1556679343-c7306c1976bc"),
    items: [
      ["", "Limonade japonaise 25 cl", 4.5], ["", "Jus de fruits 25 cl", 3.5],
      ["", "Eau minérale 50 cl", 2.0], ["", "Coca-Cola canette", 2.0], ["", "Coca-Cola zéro canette", 2.0],
      ["", "Orangina canette", 2.0], ["", "Ice Tea canette", 2.0],
      ["", "Bière chinoise 33 cl", 4.5], ["", "Asahi 33 cl", 4.5]
    ]
  }
];
