/** Kategorie oferty. Opisy z dotychczasowej strony (Usługi i podstrony), lekko uporządkowane. */
export type Category = {
  slug: string;
  name: string;
  /** Krótko na kafelku. */
  tagline: string;
  /** Opis kategorii ze starej strony. */
  intro: string;
  /** Dodatkowe listy (np. chemia). */
  groups?: { title: string; items: string[] }[];
  seoTitle: string;
  seoDescription: string;
  /** Kolory kafelka (gradient) - bez zdjec wyglada spojnie; zdjecie mozna dodac w public/images/kategorie/<slug>.webp */
  tone: [string, string];
  icon: "porcelain" | "bed" | "table" | "appliance" | "spray" | "garden";
  /** Zdjecie kategorii (przykladowe z Unsplash - do podmiany na zdjecia ze sklepu). */
  image?: string;
};

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

export const categories: Category[] = [
  {
    slug: "porcelana",
    image: unsplash("1596381302286-65d0324b7a31"),
    name: "Porcelana",
    tagline: "Zastawy, kubki i wazy w unikatowych wzorach",
    intro:
      "Porcelana to bardzo delikatny materiał, z którego od ponad tysiąca lat powstają wazy, kubki czy figurki – do dziś uważana jest za symbol luksusu i elegancji. W naszej ofercie znajdziesz szeroki wybór porcelany w różnych zdobieniach, także w unikatowych wzorach.",
    seoTitle: "Porcelana – duży wybór i ciekawe wzory",
    seoDescription: "Szeroki wybór porcelany w różnych zdobieniach: zastawy, kubki, wazy i unikatowe wzory. Sklep Grażka we Wrocławiu i online.",
    tone: ["#fbf3e2", "#efd9ac"],
    icon: "porcelain",
  },
  {
    slug: "posciele",
    image: unsplash("1674475762498-75310193b4f4"),
    name: "Pościele",
    tagline: "Pościel, koce i poduszki na każdą porę roku",
    intro:
      "Oferujemy szeroki wybór pościeli, koców i poduszek w wielu wzorach i stylach, dzięki czemu każdy znajdzie coś dla siebie. Doradzimy, jaki rodzaj pościeli będzie dla Ciebie najlepszy – nie tylko pod względem wyglądu.",
    seoTitle: "Pościele – szeroki wybór poduszek, koców i pościeli",
    seoDescription: "Pościel, koce i poduszki w wielu wzorach i stylach. Doradzimy przy wyborze. Sklep Grażka – Wrocław i zakupy online.",
    tone: ["#e4edf3", "#a9c3d3"],
    icon: "bed",
  },
  {
    slug: "obrusy",
    image: unsplash("1558535284-3ade92aa58d4"),
    name: "Obrusy",
    tagline: "Do kuchni, jadalni i na taras",
    intro:
      "Obrusy z najlepszej jakości materiałów, wykonane z dbałością o każdy szczegół. Mamy wiele wersji kolorystycznych i całą masę wzorów – dopasujesz je nie tylko do wyglądu domu, ale i do stylu życia. Do kuchni, na taras i nie tylko.",
    seoTitle: "Obrusy do kuchni, na taras i nie tylko",
    seoDescription: "Obrusy w wielu kolorach i wzorach, z dobrych materiałów. Do kuchni, jadalni i na taras. Sklep Grażka we Wrocławiu.",
    tone: ["#f6ead2", "#d9bf8c"],
    icon: "table",
  },
  {
    slug: "agd",
    image: unsplash("1650940925927-f4a30c930a4d"),
    name: "AGD",
    tagline: "Sprawdzony sprzęt, który posłuży latami",
    intro:
      "Szukając sprzętu AGD, warto zwrócić uwagę na jakość, funkcjonalność i energooszczędność. Dobrze wykonany sprzęt posłuży przez wiele lat i nie będzie się szybko psuł – właśnie taki znajdziesz u nas.",
    seoTitle: "Sprzęt AGD – szeroki wybór urządzeń i gadżetów",
    seoDescription: "Solidny sprzęt AGD do domu: jakość, funkcjonalność i energooszczędność. Sklep Grażka – Wrocław i zakupy online.",
    tone: ["#dfe8ee", "#7ea3b9"],
    icon: "appliance",
  },
  {
    slug: "chemia",
    image: unsplash("1626806819282-2c1dc01a5e0c"),
    name: "Chemia",
    tagline: "Chemia z Niemiec i Włoch oraz profesjonalna",
    intro:
      "Wybór środków chemicznych jest ogromny – mamy wiele sprawdzonych marek najpopularniejszych środków. W asortymencie posiadamy chemię niemiecką i włoską oraz chemię profesjonalną.",
    groups: [
      { title: "Środki piorące", items: ["proszki do prania", "kapsułki, płyny i żele do prania", "płyny do płukania", "środki odplamiające i wybielające"] },
      {
        title: "Sprzątanie",
        items: [
          "płyny do WC",
          "płyny do łazienki i kabin prysznicowych",
          "środki do mycia podłóg",
          "płyny do mycia szyb",
          "odświeżacze powietrza",
          "środki do czyszczenia mebli",
          "worki na śmieci",
          "ręczniki papierowe",
          "ścierki różnego rodzaju",
          "płyny do naczyń",
          "środki do zmywarek",
        ],
      },
      { title: "Chemia profesjonalna", items: ["VOIGT", "NANOMAX", "ORO", "MELT", "KALA", "SIMPLICOL – barwniki do tkanin"] },
    ],
    seoTitle: "Chemia z Niemiec i nie tylko",
    seoDescription: "Chemia niemiecka i włoska, środki piorące, do sprzątania i chemia profesjonalna (VOIGT, NANOMAX, ORO, MELT, KALA, SIMPLICOL).",
    tone: ["#e3e8f0", "#8fa3bf"],
    icon: "spray",
  },
  {
    slug: "dom-i-ogrod",
    image: unsplash("1485955900006-10f4d324d411"),
    name: "Dom i ogród",
    tagline: "Ziemia ogrodnicza, doniczki, słoiki i zakrętki",
    intro:
      "W naszej ofercie znajdziesz również ziemię ogrodniczą, różnego rodzaju doniczki, słoiki oraz zakrętki – wszystko, czego potrzeba do ogródka, na balkon i do domowych przetworów.",
    seoTitle: "Dom i ogród – ziemia, doniczki, słoiki i zakrętki",
    seoDescription: "Ziemia ogrodnicza, doniczki, słoiki i zakrętki do przetworów. Sklep Grażka we Wrocławiu i online.",
    tone: ["#efe9d6", "#c9bb8e"],
    icon: "garden",
  },
];

export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
