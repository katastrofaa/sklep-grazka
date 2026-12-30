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
  icon: "porcelain" | "bed" | "table" | "appliance" | "spray" | "garden" | "pot" | "chef" | "cake" | "box" | "broom" | "drop" | "shirt" | "gift";
  /** Zdjecie kategorii (przykladowe z Unsplash - do podmiany na zdjecia ze sklepu). */
  image?: string;
};

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

export const categories: Category[] = [
  {
    slug: "porcelana",
    image: unsplash("1596381302286-65d0324b7a31"),
    name: "Porcelana i szkło",
    tagline: "Kubki, talerze, miski, szklanki i kieliszki",
    intro:
      "Porcelana to bardzo delikatny materiał, z którego od ponad tysiąca lat powstają wazy, kubki czy figurki – do dziś uważana jest za symbol luksusu i elegancji. W naszej ofercie znajdziesz szeroki wybór porcelany w różnych zdobieniach, także w unikatowych wzorach.",
    seoTitle: "Porcelana – duży wybór i ciekawe wzory",
    seoDescription: "Szeroki wybór porcelany w różnych zdobieniach: zastawy, kubki, wazy i unikatowe wzory. Sklep Grażka we Wrocławiu i online.",
    tone: ["#fbf3e2", "#efd9ac"],
    icon: "porcelain",
  },
  {
    slug: "garnki",
    image: unsplash("1604414499020-f9ac575bc5ec"),
    name: "Garnki i patelnie",
    tagline: "Garnki, patelnie, rondle i czajniki",
    intro: "Garnki emaliowane, stalowe i z powłoką granitową, patelnie do smażenia i naleśników, rondle, brytfanny i czajniki na gaz oraz indukcję. Komplety i pojedyncze sztuki znanych marek.",
    seoTitle: "Garnki i patelnie – emaliowane, stalowe, granitowe",
    seoDescription: "Garnki, patelnie, rondle, brytfanny i czajniki. Emalia, stal nierdzewna i powłoka granitowa. Sklep Grażka we Wrocławiu i online.",
    tone: ["#f3e6d6", "#c9a57c"],
    icon: "pot",
  },
  {
    slug: "kuchnia",
    image: unsplash("1777499455310-80354aa1021f"),
    name: "Przybory kuchenne",
    tagline: "Noże, deski, sztućce i drobne przybory",
    intro: "Wszystko, co przydaje się przy gotowaniu: noże i deski, sztućce, tarki, sitka, łyżki i łopatki, młynki, wagi kuchenne, suszarki do naczyń i dziesiątki sprytnych drobiazgów.",
    seoTitle: "Przybory kuchenne – noże, deski, sztućce, akcesoria",
    seoDescription: "Noże, deski, sztućce, tarki, sitka, młynki, wagi kuchenne i suszarki do naczyń. Sklep Grażka we Wrocławiu i online.",
    tone: ["#e6ecef", "#9db4c2"],
    icon: "chef",
  },
  {
    slug: "pieczenie",
    image: unsplash("1586664510812-52b8306f3fb0"),
    name: "Pieczenie",
    tagline: "Formy, tortownice, blachy i foremki",
    intro: "Tortownice, formy do babki i keksówki, blachy, naczynia żaroodporne, foremki, wykrawacze i dodatki do dekorowania ciast – na co dzień i od święta.",
    seoTitle: "Pieczenie – formy, tortownice, blachy, foremki",
    seoDescription: "Tortownice, formy, blachy, naczynia żaroodporne, foremki i wykrawacze. Sklep Grażka we Wrocławiu i online.",
    tone: ["#f7ead9", "#dcb98f"],
    icon: "cake",
  },
  {
    slug: "przechowywanie",
    image: unsplash("1767647984458-0a75f8d92b5e"),
    name: "Pojemniki i słoiki",
    tagline: "Pojemniki, słoiki, termosy i organizery",
    intro: "Pojemniki na żywność, słoiki i zakrętki do przetworów, butelki, chlebaki, termosy, woreczki i organizery – porządek w kuchni, spiżarni i szafkach.",
    seoTitle: "Pojemniki, słoiki i zakrętki – przechowywanie",
    seoDescription: "Pojemniki na żywność, słoiki i zakrętki do przetworów, termosy, chlebaki i organizery. Sklep Grażka we Wrocławiu i online.",
    tone: ["#e8eee6", "#a9bda1"],
    icon: "box",
  },
  {
    slug: "posciele",
    image: unsplash("1674475762498-75310193b4f4"),
    name: "Pościel i ręczniki",
    tagline: "Pościel, ręczniki, koce i dywaniki",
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
    name: "Obrusy i serwetki",
    tagline: "Obrusy, bieżniki, serwetki i podkładki",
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
    name: "AGD i elektryka",
    tagline: "Drobne AGD, żarówki, baterie i latarki",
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
    tagline: "Środki piorące i czystości z Niemiec i Włoch",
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
    slug: "sprzatanie",
    image: unsplash("1563453392212-326f5e854473"),
    name: "Sprzątanie",
    tagline: "Mopy, szczotki, ścierki i worki",
    intro: "Mopy i wiadra, miotły, szczotki, gąbki i ścierki, worki na śmieci, ręczniki papierowe i papier toaletowy, rękawice oraz suszarki na pranie.",
    seoTitle: "Sprzątanie – mopy, szczotki, ścierki, worki na śmieci",
    seoDescription: "Mopy, wiadra, szczotki, ścierki, gąbki, worki na śmieci, papier toaletowy i suszarki na pranie. Sklep Grażka we Wrocławiu i online.",
    tone: ["#e2ecf0", "#93b5c4"],
    icon: "broom",
  },
  {
    slug: "kosmetyki",
    image: unsplash("1636846528145-46195929433c"),
    name: "Kosmetyki i higiena",
    tagline: "Mydła, szampony, kremy i higiena",
    intro: "Mydła, żele pod prysznic, szampony, kremy, pasty do zębów, dezodoranty i artykuły higieniczne sprawdzonych marek, m.in. Ziaja, Nivea, Joanna i Luksja.",
    seoTitle: "Kosmetyki i higiena – mydła, szampony, kremy",
    seoDescription: "Mydła, żele, szampony, kremy, pasty do zębów, dezodoranty i artykuły higieniczne. Sklep Grażka we Wrocławiu i online.",
    tone: ["#f5e9e4", "#d8b5a8"],
    icon: "drop",
  },
  {
    slug: "odziez",
    image: unsplash("1585499583264-491df5142e83"),
    name: "Rajstopy i skarpety",
    tagline: "Rajstopy, skarpety, stopki i bielizna",
    intro: "Rajstopy w wielu grubościach, skarpety, stopki, podkolanówki, bielizna i drobna odzież – dla dorosłych i dzieci.",
    seoTitle: "Rajstopy, skarpety i bielizna",
    seoDescription: "Rajstopy, skarpety, stopki, podkolanówki i bielizna dla dorosłych i dzieci. Sklep Grażka we Wrocławiu i online.",
    tone: ["#ece6f0", "#b7aac4"],
    icon: "shirt",
  },
  {
    slug: "dekoracje",
    image: unsplash("1601479604588-68d9e6d386b5"),
    name: "Świece i dekoracje",
    tagline: "Świece, znicze, figurki i ozdoby",
    intro: "Świece i świeczniki, znicze i wkłady, figurki, wazony, kartki okolicznościowe, torebki prezentowe i ozdoby świąteczne na Boże Narodzenie i Wielkanoc.",
    seoTitle: "Świece, znicze i dekoracje do domu",
    seoDescription: "Świece, świeczniki, znicze, figurki, wazony, kartki i ozdoby świąteczne. Sklep Grażka we Wrocławiu i online.",
    tone: ["#f6ecd8", "#e0c27f"],
    icon: "gift",
  },
  {
    slug: "dom-i-ogrod",
    image: unsplash("1485955900006-10f4d324d411"),
    name: "Dom i ogród",
    tagline: "Doniczki, ziemia, wieszaki, półki i drobiazgi",
    intro:
      "Ziemia ogrodnicza, nawozy i doniczki, środki na owady, wieszaki, półki i akcesoria łazienkowe, parasole, torby oraz artykuły biurowe – wszystko, co przydaje się w domu, na balkonie i w ogródku.",
    seoTitle: "Dom i ogród – doniczki, ziemia, wieszaki i akcesoria",
    seoDescription: "Ziemia ogrodnicza, doniczki, środki na owady, wieszaki, półki, parasole i drobne artykuły do domu. Sklep Grażka we Wrocławiu i online.",
    tone: ["#efe9d6", "#c9bb8e"],
    icon: "garden",
  },
];

export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
