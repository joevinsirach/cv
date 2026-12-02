// Contenu du CV. C'est le seul fichier à modifier pour le mettre à jour.
//
// Dates au format "AAAA-MM". `end: null` = toujours en cours.
// `level` (optionnel) fixe la hauteur de la barre ; sans `level`, elle est
// calculée automatiquement pour que les logos ne se chevauchent pas.
// `logo` : chemin d'image (ou tableau de chemins). Sans logo, le nom est
// affiché en texte avec la police `font` : "sans" (défaut), "serif" ou "script".

window.CV = {
  // Sert aussi à la carte de visite (/visitcard) et au QR code « ajouter le contact ».
  person: {
    name: "Joevin SIRACH",
    firstName: "Joevin",
    lastName: "SIRACH",
    company: "JSD Global Design",
    email: "joevinsirach@gmail.com",
    phone: "+33 7 69 59 62 00",
    links: ["https://jsdglobaldesign.fr/", "https://www.behance.net/joevin"],
    city: "Lyon",
    country: "France",
    cvUrl: "https://joevinsirach.github.io/cv/",
    cardUrl: "https://joevinsirach.github.io/visitcard/",
  },

  timeline: {
    start: "2015-06",

    // Au-dessus de l'axe : missions longues
    experiences: [
      { name: "Ville de Lyon", start: "2015-09", end: "2015-10", level: 337, logo: "assets/logos/ville-de-lyon.png", logoHeight: 30 },
      { name: "Groupe SEB", start: "2016-01", end: "2016-12", level: 246, logo: "assets/logos/groupe-seb.png", logoHeight: 40 },
      { name: "myKamie", start: "2017-03", end: "2017-12", level: 342, logo: "assets/logos/mykamie.png", logoHeight: 24 },
      { name: "PMP", start: "2020-08", end: null, level: 311, logo: "assets/logos/pmp.png", logoHeight: 20, note: "(clothing brand for an influencer)" },
    ],

    // Sous l'axe : collaborations / projets clients
    collaborations: [
      { name: "Alinea", start: "2015-11", end: "2015-12", level: 289, logo: "assets/logos/alinea.png", logoHeight: 24 },
      { name: "EDF ENR", start: "2017-01", end: "2017-02", level: 127, logo: "assets/logos/edf-enr.png", logoHeight: 28 },
      { name: "Socreha", start: "2018-01", end: "2020-12", level: 282, logo: "assets/logos/socreha.png", logoHeight: 28, note: "(furniture design and interior architecture)" },
      { name: "Pitaya / OléMains!", start: "2021-03", end: "2021-04", level: 349, logo: ["assets/logos/pitaya.png", "assets/logos/olemains.png"], logoHeight: [48, 30] },
      { name: "pmtea / TDV", start: "2021-07", end: "2021-08", level: 282, logo: ["assets/logos/pmtea.png", "assets/logos/tdv.png"], logoHeight: [26, 38] },
      { name: "Vending Tradition", start: "2021-11", end: "2021-12", level: 178, logo: "assets/logos/vending-tradition.png", logoHeight: 40 },
      { name: "Déco d'Avenir", start: "2022-03", end: "2022-04", level: 137, logo: "assets/logos/deco-davenir.png", logoHeight: 32 },
      { name: "KGG", start: "2022-07", end: "2022-08", level: 61, logo: "assets/logos/kgg.png", logoHeight: 28 },
      { name: "Moët & Chandon", start: "2023-04", end: "2023-04", level: 192, logo: "assets/logos/moet-chandon.png", logoHeight: 44 },
      { name: "WaterFlush", start: "2023-07", end: "2023-07", level: 117, logo: "assets/logos/waterflush.png", logoHeight: 40 },

      // Dates estimées, à corriger
      { name: "Sephora", start: "2024-04", end: "2024-05", logo: "assets/logos/sephora.png", logoHeight: 17 },
      { name: "Vuse", start: "2024-08", end: "2024-09", logo: "assets/logos/vuse.png", logoHeight: 24 },
      { name: "Velo", start: "2024-12", end: "2025-01", logo: "assets/logos/velo.png", logoHeight: 24 },
      { name: "DéliChoc", start: "2025-05", end: "2025-06", logo: "assets/logos/delichoc.png", logoHeight: 28 },
      { name: "Kinder", start: "2025-10", end: "2025-11", logo: "assets/logos/kinder.png", logoHeight: 28 },
      { name: "Lillet", start: "2026-03", end: "2026-04", logo: "assets/logos/lillet.png", logoHeight: 36 },
    ],
  },

  software: [
    { name: "Bureautique", tools: ["Excel", "Word"], level: 0.55 },
    { name: "Render", tools: ["Keyshot", "VRay"], level: 0.97 },
    { name: "3D", tools: ["Rhinoceros", "Blender", "3DS Max"], level: 0.95 },
    { name: "2D", tools: ["Photoshop", "Illustrator", "InDesign"], level: 0.84 },
    { name: "Video", tools: ["After Effects", "Final Cut Pro"], level: 0.47 },
  ],
};
