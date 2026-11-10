export type Category = 
  | "all"
  | "simple" 
  | "friends" 
  | "travel" 
  | "skills" 
  | "impact";

export interface BucketItem {
  id: string;
  title: string;
  category: Category;
  categoryLabel: string;
  tag: string;
  tagColor: "volt" | "purple" | "coral" | "emerald" | "amber";
  participantsCount: number;
  featured?: boolean;
  bentoSize?: "large" | "medium" | "small" | "wide";
  description?: string;
  gradient?: string;
  author?: {
    name: string;
    avatar: string;
    handle: string;
  };
  timeAgo?: string;
}

export const CATEGORIES_LIST = [
  { id: "all", label: "🔥 Todas" },
  { id: "simple", label: "🍕 Cotidianas & Familia" },
  { id: "friends", label: "⚡ Locuras con Amigos" },
  { id: "travel", label: "✈️ Viajes & Aventura" },
  { id: "skills", label: "🧠 Skills & Maestría" },
  { id: "impact", label: "🌱 Impacto Social" },
] as const;

export const INITIAL_FEATURED_ITEMS: BucketItem[] = [
  {
    id: "item-1",
    title: "Tarde de piscina con amigos, asado y música que te haga llorar de risa",
    category: "simple",
    categoryLabel: "Simple Pleasure",
    tag: "🔥 TRENDING HYPE",
    tagColor: "volt",
    participantsCount: 4820,
    featured: true,
    bentoSize: "large",
    description: "No todo en la vida es saltar al Everest. Los mejores recuerdos casi siempre huelen a cloro, humo de leña y anécdotas repetidas mil veces.",
    gradient: "from-lime-950/40 via-[#13161c] to-[#0d0e12]",
  },
  {
    id: "item-2",
    title: "Cenar pizza artesanal un viernes con tus viejos y escuchar sus historias de juventud",
    category: "simple",
    categoryLabel: "Family & Roots",
    tag: "❤️ ESSENTIAL",
    tagColor: "purple",
    participantsCount: 3190,
    featured: true,
    bentoSize: "medium",
    description: "Pregúntales cómo se conocieron y qué soñaban a tus 20 años antes de que el tiempo corra.",
    gradient: "from-purple-950/40 via-[#13161c] to-[#0d0e12]",
  },
  {
    id: "item-3",
    title: "Saltar en paracaídas sobre los Alpes Suizos o el desierto de Atacama",
    category: "travel",
    categoryLabel: "Extreme Epic",
    tag: "⚡ ADRENALINE",
    tagColor: "coral",
    participantsCount: 8940,
    featured: true,
    bentoSize: "small",
    description: "Sentir el vacío puro a 4,000 metros de altura mientras la tierra gira debajo.",
  },
  {
    id: "item-4",
    title: "Aprender a tocar un instrumento acústico y cantar frente a una fogata",
    category: "skills",
    categoryLabel: "Mastery",
    tag: "🎸 SOUL CRAFT",
    tagColor: "amber",
    participantsCount: 2420,
    bentoSize: "small",
    description: "Dominar al menos 4 acordes para cantar con la gente que amas bajo las estrellas.",
  },
  {
    id: "item-5",
    title: "Plantar un bosque nativo o financiar la educación de un niño",
    category: "impact",
    categoryLabel: "Legacy",
    tag: "🌱 DEEP IMPACT",
    tagColor: "emerald",
    participantsCount: 1870,
    bentoSize: "wide",
    description: "Dejar este mundo un poquito mejor y más verde que como lo encontraste al nacer.",
  },
  {
    id: "item-6",
    title: "Ver auroras boreales en Noruega dentro de un iglú de cristal",
    category: "travel",
    categoryLabel: "Wanderlust",
    tag: "🌌 ASTRONOMICAL",
    tagColor: "purple",
    participantsCount: 15400,
    bentoSize: "medium",
    description: "Ver el cielo teñirse de verde esmeralda y violeta con una taza de chocolate caliente.",
  },
  {
    id: "item-7",
    title: "Hacer un roadtrip improvisado sin GPS solo doblando a la derecha",
    category: "friends",
    categoryLabel: "Crazy Run",
    tag: "🚗 SPONTANEOUS",
    tagColor: "volt",
    participantsCount: 5120,
    bentoSize: "small",
    description: "Comprar snacks en una gasolinera a las 3 AM y ver el amanecer donde acabe la carretera.",
  },
];

export const LIVE_ACTIVITY_FEED = [
  {
    user: "Alex O.",
    handle: "@alex_o",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
    action: "tachó de su lista",
    item: "Aprender a preparar pasta fresca al pesto desde cero",
    timeAgo: "hace 2 min",
    badge: "DONE ✓",
  },
  {
    user: "Valeria M.",
    handle: "@valeriam",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80",
    action: "agregó a sus sueños",
    item: "Bucear con manta rayas gigantes en Indonesia",
    timeAgo: "hace 7 min",
    badge: "NEW +",
  },
  {
    user: "Santi Ramos",
    handle: "@santir",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    action: "tachó de su lista",
    item: "Correr mis primeros 21K sin parar a caminar",
    timeAgo: "hace 14 min",
    badge: "DONE ✓",
  },
];

