export type Category = 
  | "all"
  | "couple"
  | "simple" 
  | "travel" 
  | "friends" 
  | "skills" 
  | "impact";

export type Priority = "high" | "medium" | "low";

export interface BucketUser {
  username: string;
  displayName: string;
  password?: string;
  avatarEmoji: string;
}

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

export interface UserTask {
  id: string;
  listId?: string;
  title: string;
  description?: string;
  category: Category;
  categoryLabel: string;
  completed: boolean;
  completedAt?: string;
  completedBy?: string;
  createdAt: string;
  createdBy?: string;
  targetDate?: string;
  priority: Priority;
  notes?: string;
}

export interface BucketList {
  id: string;
  title: string;
  description: string;
  isShared: boolean;
  coverEmoji: string;
  themeColor: "volt" | "purple" | "coral" | "emerald" | "amber";
  createdAt: string;
  authorNames: string[];
  ownerUsername?: string;
  memberUsernames?: string[];
  shareCode?: string;
}

export const CATEGORIES_LIST = [
  { id: "all", label: "🔥 Todas" },
  { id: "couple", label: "❤️ Citas & Intimidad" },
  { id: "simple", label: "🍜 Comida & Salidas" },
  { id: "travel", label: "✈️ Escapadas & Viajes" },
  { id: "skills", label: "🎬 Cine & Planes Caseros" },
] as const;

export const DEFAULT_USERS: BucketUser[] = [
  { username: "alex", displayName: "Alex", password: "alex", avatarEmoji: "⚡" },
  { username: "geraldine", displayName: "Geraldine", password: "geraldine", avatarEmoji: "❤️" },
];

export const DEFAULT_LISTS: BucketList[] = [
  {
    id: "mi-lista-alex",
    title: "Mi Bucket Personal (Alex)",
    description: "Metas y sueños individuales de Alex antes de morir.",
    isShared: false,
    coverEmoji: "⚡",
    themeColor: "volt",
    createdAt: "Noviembre 2026",
    authorNames: ["Alex"],
    ownerUsername: "alex",
    memberUsernames: ["alex"],
    shareCode: "ALEX-01",
  },
  {
    id: "mi-lista-geraldine",
    title: "Mi Bucket Personal (Geraldine)",
    description: "Metas, gustos y sueños individuales de Geraldine.",
    isShared: false,
    coverEmoji: "🌸",
    themeColor: "purple",
    createdAt: "Noviembre 2026",
    authorNames: ["Geraldine"],
    ownerUsername: "geraldine",
    memberUsernames: ["geraldine"],
    shareCode: "GERA-01",
  },
  {
    id: "amor-contra-viento-y-marea",
    title: "Amor contra viento y marea",
    description: "Nuestra lista vinculada de momentos, citas románticas y locuras juntos.",
    isShared: true,
    coverEmoji: "❤️✨",
    themeColor: "coral",
    createdAt: "Noviembre 2026",
    authorNames: ["Alex", "Geraldine"],
    ownerUsername: "alex",
    memberUsernames: ["alex", "geraldine"],
    shareCode: "AMOR-2026",
  },
];

export const INITIAL_USER_TASKS: UserTask[] = [
  {
    id: "couple-ramen",
    listId: "amor-contra-viento-y-marea",
    title: "Ir a comer ramen calientito en una noche lluviosa",
    description: "Pedir dos bowls bien servidos con extra huevo y gyozas para compartir.",
    category: "simple",
    categoryLabel: "Comida & Salidas",
    completed: true,
    completedAt: "15 de Noviembre",
    completedBy: "Geraldine",
    createdAt: "10 de Noviembre, 2026",
    createdBy: "Geraldine",
    priority: "high",
  },
  {
    id: "couple-cine",
    listId: "amor-contra-viento-y-marea",
    title: "Ir al cine en la última función con palomitas grandes y besarnos en el fondo",
    description: "Elegir una película de terror o estreno para acurrucarnos toda la función.",
    category: "skills",
    categoryLabel: "Cine & Planes Caseros",
    completed: false,
    createdAt: "12 de Noviembre, 2026",
    createdBy: "Alex",
    targetDate: "Este fin de semana",
    priority: "high",
  },
  {
    id: "couple-carro",
    listId: "amor-contra-viento-y-marea",
    title: "Hacer el amor en el carro en un mirador con los vidrios empañados",
    description: "Manejar de noche a un lugar tranquilo con buena música y dejarnos llevar sin prisa.",
    category: "couple",
    categoryLabel: "Citas & Intimidad",
    completed: false,
    createdAt: "14 de Noviembre, 2026",
    createdBy: "Alex",
    targetDate: "Próxima escapada nocturna",
    priority: "high",
  },
  {
    id: "alex-21k",
    listId: "mi-lista-alex",
    title: "Correr mis primeros 21K oficiales sin parar a caminar",
    description: "Completar la media maratón.",
    category: "skills",
    categoryLabel: "Proyectos & Retos",
    completed: false,
    createdAt: "01 de Noviembre, 2026",
    createdBy: "Alex",
    priority: "medium",
    targetDate: "Octubre 2027",
  },
  {
    id: "gera-spa",
    listId: "mi-lista-geraldine",
    title: "Hacer un viaje de spa y relajación total un fin de semana",
    description: "Desconectarme de todo y consentirme.",
    category: "simple",
    categoryLabel: "Comida & Salidas",
    completed: false,
    createdAt: "05 de Noviembre, 2026",
    createdBy: "Geraldine",
    priority: "medium",
  },
];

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
    user: "Alex & Geraldine",
    handle: "@alex_geraldine",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
    action: "tacharon en 'Amor contra viento y marea'",
    item: "Ir a comer ramen calientito en una noche lluviosa",
    timeAgo: "hace unos minutos",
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
