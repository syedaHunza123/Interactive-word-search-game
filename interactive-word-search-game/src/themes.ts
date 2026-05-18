export type Theme = {
  id: string;
  name: string;
  emoji: string;
  words: string[];
  gradient: string; // tailwind gradient classes for header
  accent: string;   // primary color name
  bg: string;       // page background gradient
  foundColors: string[]; // colors cycled for found words
};

export const THEMES: Theme[] = [
  {
    id: "animals",
    name: "Animals",
    emoji: "🦁",
    words: [
      "LION", "TIGER", "ELEPHANT", "GIRAFFE", "ZEBRA",
      "MONKEY", "PANDA", "KOALA", "DOLPHIN", "EAGLE",
      "TURTLE", "RABBIT",
    ],
    gradient: "from-amber-500 via-orange-500 to-rose-500",
    accent: "amber",
    bg: "from-amber-50 via-orange-50 to-rose-50",
    foundColors: [
      "bg-amber-300/70",
      "bg-orange-300/70",
      "bg-rose-300/70",
      "bg-yellow-300/70",
      "bg-red-300/70",
      "bg-pink-300/70",
    ],
  },
  {
    id: "space",
    name: "Space",
    emoji: "🚀",
    words: [
      "PLANET", "GALAXY", "COMET", "NEBULA", "ASTEROID",
      "ROCKET", "SATURN", "MARS", "MOON", "STAR",
      "ORBIT", "COSMOS",
    ],
    gradient: "from-indigo-500 via-purple-500 to-fuchsia-500",
    accent: "indigo",
    bg: "from-slate-900 via-indigo-950 to-purple-950",
    foundColors: [
      "bg-indigo-400/70",
      "bg-purple-400/70",
      "bg-fuchsia-400/70",
      "bg-violet-400/70",
      "bg-pink-400/70",
      "bg-blue-400/70",
    ],
  },
  {
    id: "food",
    name: "Food",
    emoji: "🍕",
    words: [
      "PIZZA", "BURGER", "SUSHI", "PASTA", "TACO",
      "SALAD", "BREAD", "CHEESE", "CHICKEN", "NOODLE",
      "MANGO", "COOKIE",
    ],
    gradient: "from-red-500 via-orange-500 to-yellow-500",
    accent: "red",
    bg: "from-red-50 via-orange-50 to-yellow-50",
    foundColors: [
      "bg-red-300/70",
      "bg-orange-300/70",
      "bg-yellow-300/70",
      "bg-lime-300/70",
      "bg-pink-300/70",
      "bg-amber-300/70",
    ],
  },
  {
    id: "nature",
    name: "Nature",
    emoji: "🌲",
    words: [
      "FOREST", "RIVER", "MOUNTAIN", "OCEAN", "FLOWER",
      "MEADOW", "VALLEY", "DESERT", "ISLAND", "CANYON",
      "WATERFALL", "GLACIER",
    ],
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    accent: "emerald",
    bg: "from-emerald-50 via-teal-50 to-cyan-50",
    foundColors: [
      "bg-emerald-300/70",
      "bg-teal-300/70",
      "bg-cyan-300/70",
      "bg-green-300/70",
      "bg-lime-300/70",
      "bg-sky-300/70",
    ],
  },
  {
    id: "tech",
    name: "Technology",
    emoji: "💻",
    words: [
      "COMPUTER", "INTERNET", "KEYBOARD", "MOUSE", "SCREEN",
      "ROBOT", "PIXEL", "SERVER", "BROWSER", "LAPTOP",
      "MOBILE", "CODE",
    ],
    gradient: "from-cyan-500 via-blue-500 to-indigo-500",
    accent: "blue",
    bg: "from-slate-50 via-blue-50 to-cyan-50",
    foundColors: [
      "bg-cyan-300/70",
      "bg-blue-300/70",
      "bg-indigo-300/70",
      "bg-sky-300/70",
      "bg-teal-300/70",
      "bg-violet-300/70",
    ],
  },
];
