export interface Cake {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  priceLabel: string;
  priceNote: string;
  basePrice: number | null;
  priceTableId?: "hojarasca" | "panqueque";
  description: string;
  bgColor: string;
  bgDeepColor: string;
  accentColor: string;
  cakeImage: string;
  particleImage: string;
  notes: string[];
  badge?: string;
}

export interface PriceRow {
  servings: string;
  price: string;
  priceNumber: number;
}

export interface PriceCategory {
  id: "hojarasca" | "normales" | "panqueque";
  title: string;
  description: string;
  rows: PriceRow[];
}

export interface ExtraOption {
  id: string;
  title: string;
  priceLabel: string;
  priceNumber: number;
  description: string;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const BUSINESS_INFO = {
  brand: "PASTELERÍA CASERA",
  tagline: "Tortas hechas a mano, con tus sabores favoritos y a tu medida.",
  whatsappDisplay: "+56 9 8125 6548",
  whatsappNumber: "56981256548",
  instagram: "@magdalena.pasteleria.casera37",
  instagramUrl: "https://instagram.com/magdalena.pasteleria.casera37",
  leadTime: "Encargos con 1 a 2 días de anticipación",
};

export const SPECIAL_CAKES: Cake[] = [
  {
    id: "amor",
    name: "TORTA AMOR",
    shortName: "Amor",
    subtitle: "Clásica de Hojarasca y Bizcocho",
    priceLabel: "Desde $25.000",
    priceNote: "Tabla con hojarasca · 10 a 50 personas",
    basePrice: 25000,
    priceTableId: "hojarasca",
    description:
      "Capas crujientes de hojarasca artesanal, manjar cremoso, suave crema muselina y bizcocho de frambuesa o frutilla.",
    bgColor: "#5c1f38",
    bgDeepColor: "#361020",
    accentColor: "#f48fb1",
    cakeImage: `${BASE_PATH}/images/torta-amor.png`,
    particleImage: `${BASE_PATH}/images/cake-particles-berries.png`,
    notes: ["Hojarasca", "Manjar", "Crema Muselina", "Frambuesa / Frutilla"],
    badge: "Favorita",
  },
  {
    id: "italiana",
    name: "TORTA ITALIANA",
    shortName: "Italiana",
    subtitle: "Hojarasca, Merengue y Berries",
    priceLabel: "Desde $25.000",
    priceNote: "Tabla con hojarasca · 10 a 50 personas",
    basePrice: 25000,
    priceTableId: "hojarasca",
    description:
      "Hojarasca casera, manjar, disco de merengue crocante y bizcocho a elección de frambuesa, arándanos o frutilla.",
    bgColor: "#3b2554",
    bgDeepColor: "#211433",
    accentColor: "#c5a3e6",
    cakeImage: `${BASE_PATH}/images/torta-italiana.png`,
    particleImage: `${BASE_PATH}/images/cake-particles-berries.png`,
    notes: ["Hojarasca", "Disco de Merengue", "Manjar", "Berries"],
    badge: "De la Casa",
  },
  {
    id: "tiramisu",
    name: "TIRAMISÚ",
    shortName: "Tiramisú",
    subtitle: "Café, Queso Filadelfia y Cacao",
    priceLabel: "A confirmar",
    priceNote: "Consultar valor según porciones",
    basePrice: null,
    description:
      "Bizcocho y galleta de champaña con crema a base de queso Filadelfia y chantilly, remojados en café con esencia de ron y chocolate amargo espolvoreado.",
    bgColor: "#422719",
    bgDeepColor: "#26150d",
    accentColor: "#e0b07b",
    cakeImage: `${BASE_PATH}/images/torta-tiramisu.png`,
    particleImage: `${BASE_PATH}/images/cake-particles-coffee.png`,
    notes: ["Queso Filadelfia", "Café & Ron", "Galleta Champaña", "Cacao Amargo"],
    badge: "Especial",
  },
  {
    id: "selva-negra",
    name: "SELVA NEGRA",
    shortName: "Selva Negra",
    subtitle: "Chocolate, Crema y Cerezas",
    priceLabel: "A confirmar",
    priceNote: "Consultar valor según porciones",
    basePrice: null,
    description:
      "Esponjosos bizcochos de chocolate rellenos con crema chantilly y dulce de cerezas, o con dulce de frambuesa si lo prefieres.",
    bgColor: "#4a1824",
    bgDeepColor: "#2b0d14",
    accentColor: "#f26b82",
    cakeImage: `${BASE_PATH}/images/torta-selva-negra.png`,
    particleImage: `${BASE_PATH}/images/cake-particles-cherry.png`,
    notes: ["Bizcocho Chocolate", "Crema", "Dulce de Cerezas", "Frambuesa Opcional"],
    badge: "Clásica",
  },
  {
    id: "panqueque-naranja",
    name: "PANQUEQUE NARANJA",
    shortName: "Naranja",
    subtitle: "Capas Cítricas de Panqueque",
    priceLabel: "Desde $25.000",
    priceNote: "Tabla de panqueque · 10 a 45 personas",
    basePrice: 25000,
    priceTableId: "panqueque",
    description:
      "Delicada torta de finas capas de panqueque de naranja con relleno cítrico fresco y aroma natural.",
    bgColor: "#9e5312",
    bgDeepColor: "#633208",
    accentColor: "#ffca62",
    cakeImage: `${BASE_PATH}/images/torta-panqueque-naranja.png`,
    particleImage: `${BASE_PATH}/images/cake-particles-orange.png`,
    notes: ["Panqueque Artesanal", "Crema de Naranja", "Cítrico Fresco"],
    badge: "Panqueque",
  },
  {
    id: "panqueque-chocolate",
    name: "PANQUEQUE CHOCO",
    shortName: "Chocolate",
    subtitle: "Panqueque y Ganache de Chocolate",
    priceLabel: "Desde $25.000",
    priceNote: "Tabla de panqueque · 10 a 45 personas",
    basePrice: 25000,
    priceTableId: "panqueque",
    description:
      "Intensa torta de capas de panqueque de chocolate intercaladas con suave y brillante ganache de chocolate artesanal.",
    bgColor: "#2e1c16",
    bgDeepColor: "#1a0f0c",
    accentColor: "#d99b66",
    cakeImage: `${BASE_PATH}/images/torta-panqueque-chocolate.png`,
    particleImage: `${BASE_PATH}/images/cake-particles-coffee.png`,
    notes: ["Panqueque Chocolate", "Ganache Artesanal", "Intenso Cacao"],
    badge: "Panqueque",
  },
  {
    id: "digna",
    name: "TORTA DIGNA",
    shortName: "Digna",
    subtitle: "Chocolate, Vainilla y Frutos Rojos",
    priceLabel: "A confirmar",
    priceNote: "Consultar valor según porciones",
    basePrice: null,
    description:
      "Bizcochos combinados de chocolate y vainilla, rellena de crema con dulce de cereza, crema con dulce de frambuesa y frambuesa congelada.",
    bgColor: "#521c3c",
    bgDeepColor: "#300f23",
    accentColor: "#f7a8be",
    cakeImage: `${BASE_PATH}/images/torta-digna.png`,
    particleImage: `${BASE_PATH}/images/cake-particles-cherry.png`,
    notes: ["Choco & Vainilla", "Dulce de Cereza", "Dulce de Frambuesa", "Frambuesa"],
    badge: "Exclusiva",
  },
];

export const PRICE_CATEGORIES: PriceCategory[] = [
  {
    id: "hojarasca",
    title: "Tortas con hojarasca y bizcocho",
    description: "Como la Torta Amor o la Torta Italiana, con rellenos a elegir.",
    rows: [
      { servings: "10 personas", price: "$25.000", priceNumber: 25000 },
      { servings: "15 personas", price: "$30.000", priceNumber: 30000 },
      { servings: "20 personas", price: "$35.000", priceNumber: 35000 },
      { servings: "25 personas", price: "$40.000", priceNumber: 40000 },
      { servings: "30 personas", price: "$45.000", priceNumber: 45000 },
      { servings: "40 a 45 personas", price: "$58.000", priceNumber: 58000 },
      { servings: "50 personas", price: "$65.000", priceNumber: 65000 },
    ],
  },
  {
    id: "normales",
    title: "Tortas normales",
    description: "2 bizcochos y 3 rellenos a tu elección.",
    rows: [
      { servings: "6 a 8 personas", price: "$15.000", priceNumber: 15000 },
      { servings: "10 personas", price: "$20.000", priceNumber: 20000 },
      { servings: "15 personas", price: "$25.000", priceNumber: 25000 },
      { servings: "20 personas", price: "$30.000", priceNumber: 30000 },
      { servings: "25 personas", price: "$35.000", priceNumber: 35000 },
      { servings: "30 personas", price: "$40.000", priceNumber: 40000 },
      { servings: "40 a 45 personas", price: "$50.000", priceNumber: 50000 },
      { servings: "50 personas", price: "$60.000", priceNumber: 60000 },
    ],
  },
  {
    id: "panqueque",
    title: "Tortas de panqueque",
    description: "De panqueque naranja o panqueque chocolate.",
    rows: [
      { servings: "10 personas", price: "$25.000", priceNumber: 25000 },
      { servings: "15 personas", price: "$30.000", priceNumber: 30000 },
      { servings: "20 personas", price: "$35.000", priceNumber: 35000 },
      { servings: "25 personas", price: "$40.000", priceNumber: 40000 },
      { servings: "30 personas", price: "$45.000", priceNumber: 45000 },
      { servings: "40 a 45 personas", price: "$60.000", priceNumber: 60000 },
    ],
  },
];

export const CUSTOMIZER_OPTIONS = {
  bizcochos: [
    "Bizcocho de nuez",
    "Bizcocho de amapola",
    "Bizcocho de vainilla",
    "Bizcocho de limón",
    "Bizcocho de chocolate",
  ],
  rellenosFruta: ["Frutilla", "Frambuesa", "Durazno", "Piña", "Arándanos"],
  rellenosCrema: [
    "Crema de avellana (Nutella)",
    "Crema de maracuyá",
    "Crema de lúcuma",
    "Manjar solo",
    "Manjar nuez",
    "Crema pastelera (la de los berlines)",
    "Ganache de chocolate",
    "Ganache nuez",
    "Crema oreo",
    "Crema con nuez",
    "Crema muselina",
  ],
  cremaPorFuera: [
    "Crema de café",
    "Crema de chocolate",
    "Crema oreo",
    "Crema blanca sin sabor",
    "Crema chantilly semidulce",
  ],
};

export const EXTRA_OPTIONS: ExtraOption[] = [
  {
    id: "extra-rellenos",
    title: "Más de 3 rellenos",
    priceLabel: "+$3.000",
    priceNumber: 3000,
    description:
      "Si quieres una torta con más de 3 rellenos, se suman $3.000 (en tortas de bizcocho y rellenos).",
  },
  {
    id: "personalizada",
    title: "Tortas personalizadas",
    priceLabel: "+$3.000",
    priceNumber: 3000,
    description:
      "Logos o fotos en papel de arroz, o topper de caricaturas, de niños o de adultos para colocar encima de la torta.",
  },
];

export function formatCLP(amount: number): string {
  return "$" + amount.toLocaleString("es-CL");
}
