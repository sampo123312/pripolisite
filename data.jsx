/* Pripoli — content & static data ----------------------------- */

const IMG = {
  // Hero — cinematic restaurant & event shots
  heroA:  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2200&q=85",
  heroB:  "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=2200&q=85",
  heroC:  "https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=2200&q=85",

  // Intro / about
  intro1: "https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?auto=format&fit=crop&w=1200&q=85",
  intro2: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85",

  // Dishes — all unique food photography
  dish1:  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85",
  dish2:  "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=900&q=85",
  dish3:  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85",
  dish4:  "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=85",

  // Venue spaces — unique conference/event photography
  space1: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85",
  space2: "https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&w=1400&q=85",
  space3: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1400&q=85",
  space4: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1400&q=85",

  // Gallery — all unique images covering food, venue & atmosphere
  gal1:   "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85",
  gal2:   "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85",
  gal3:   "https://images.unsplash.com/photo-1504674900778-d0aa17e344a8?auto=format&fit=crop&w=900&q=85",
  gal4:   "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85",
  gal5:   "https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?auto=format&fit=crop&w=900&q=85",
  gal6:   "https://images.unsplash.com/photo-1482049016688-2d3e1291311a?auto=format&fit=crop&w=900&q=85",
  gal7:   "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=85",
  gal8:   "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85",
  gal9:   "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=85",
};

/* ── lunch week ── */
const LUNCH_DAYS = [
  { id: "ma", short: "Ma", long: "Maanantai", date: "19.5",
    soup: { name: "Lämmin parsakaalikeitto", tags: ["G","L"] },
    mains: [
      { name: "Hidaspaistettu härkä, juuressose ja punaviinikastike", tags: ["G","L"], featured: true, img: "dish1" },
      { name: "Paistettu siika, sitruunabeurre blanc, perunat",       tags: ["G"], img: "dish2" },
      { name: "Uunijuurekset, vuohenjuusto ja saksanpähkinä",         tags: ["VE","G"], img: "dish3" },
    ],
    dessert: "Suklaa–vadelma trifle",
  },
  { id: "ti", short: "Ti", long: "Tiistai", date: "20.5",
    soup: { name: "Sahramin tuoksuinen kalakeitto", tags: ["G"] },
    mains: [
      { name: "Karjalanpaisti, perinteisesti haudutettu, perunamuusi", tags: ["G","L"], img: "dish4" },
      { name: "Lohifilee, fenkoli, dilliöljy",                          tags: ["G"], featured: true, img: "dish2" },
      { name: "Pastatorni, paahdetut tomaatit ja basilika",             tags: ["VEG"], img: "dish1" },
    ],
    dessert: "Kanelimousse ja paahdettu kaura",
  },
  { id: "ke", short: "Ke", long: "Keskiviikko", date: "21.5",
    soup: { name: "Maa-artisokkasose, paahdettu pekoni", tags: ["G"] },
    mains: [
      { name: "Kanan supreme, mustatorvisienikastike, peruna-juuripyree", tags: ["G"], img: "dish3" },
      { name: "Paistettu kuha, ruohosipulivoi ja varhaisperunat",          tags: ["G","L"], img: "dish2" },
      { name: "Härkäpapu-pyttipannu, fermentoidut sienet",                 tags: ["VE"], featured: true, img: "dish4" },
    ],
    dessert: "Pannacotta ja tyrnihilloke",
  },
  { id: "to", short: "To", long: "Torstai", date: "22.5",
    soup: { name: "Kukkakaali-velouté, paahdettuja manteleita", tags: ["G","VE"] },
    mains: [
      { name: "Lampaan karee, yrttikuori, paahdetut juurekset", tags: ["G","L"], featured: true, img: "dish1" },
      { name: "Uunilohi, sitruuna-kapris kastike",              tags: ["G"], img: "dish2" },
      { name: "Sienirisotto, parmesaani, persilja",             tags: ["VEG","G"], img: "dish3" },
    ],
    dessert: "Tyrnitarte ja vaniljakerma",
  },
  { id: "pe", short: "Pe", long: "Perjantai", date: "23.5",
    soup: { name: "Klassinen lohikeitto, tilliöljy", tags: ["G"] },
    mains: [
      { name: "Pripolin signature-burger, brioche, lehmänjuusto, trufflemajoneesi", tags: [], featured: true, img: "dish4" },
      { name: "Paistettu ahven, perunamuusi, sitruunavoi",                            tags: ["G"], img: "dish2" },
      { name: "Paahdettu kukkakaali, tahini, granaattiomena",                         tags: ["VE","G"], img: "dish3" },
    ],
    dessert: "Mustikkapiirakka ja vaniljajäätelö",
  },
];

const TAG_LABELS = {
  "G":   "Gluteeniton",
  "L":   "Laktoositon",
  "VE":  "Vegaani",
  "VEG": "Kasvis",
  "M":   "Maidoton",
};

/* ── spaces ── */
const SPACES = [
  { id: "kabinetti", title: "Kabinetti", capacity: "8–18 hlö",
    note: "Yksityinen, akustisesti rauhoitettu kabinetti — täydellinen johtoryhmän kokouksiin, neuvotteluihin ja pienten ryhmien illallisiin.",
    img: "space1",
    features: ["AV-tekniikka", "Räätälöity lounas tai menu", "Täysi kokousvarustus"],
  },
  { id: "sali", title: "Pääsali", capacity: "20–90 hlö",
    note: "Valoisa pääsali Tiedepuisto 4K:ssa — avoin pohjaratkaisu sopii seminaareihin, yritysjuhliin ja lounastilaisuuksiin.",
    img: "space2",
    features: ["Vapaa pohjaratkaisu", "Koko päivän ohjelmat", "Kokouslounas tai buffeetti"],
  },
  { id: "neuvottelu", title: "Neuvotteluhuone", capacity: "6–14 hlö",
    note: "Kompakti kokoustila nopeisiin neuvotteluihin ja tiimipalavereihin — aamukahvista iltapäiväkahviin.",
    img: "space3",
    features: ["Hybridineuvottelu", "Näyttö ja HDMI", "Kahvitarjoilu"],
  },
  { id: "aula", title: "Aula & yhteiset tilat", capacity: "30–120 hlö",
    note: "Tiedepuiston aulassa ja yhteisissä tiloissa onnistuvat suuremmat verkostoitumistilaisuudet ja messut.",
    img: "space4",
    features: ["Joustava layout", "Catering paikan päälle", "Näyttelypisteet"],
  },
];

const EVENT_TYPES = [
  { code: "01", title: "Kokoukset",         sub: "Aamukokous, kokouslounas, koko päivän koulutus — yhdessä paikassa." },
  { code: "02", title: "Yritysjuhlat",      sub: "Räätälöity lounas tai menu, virkistys- ja pikkujoulutilaisuudet."   },
  { code: "03", title: "Seminaarit",        sub: "20–90 osallistujaa, hybridivalmius, taukotarjoilut."                },
  { code: "04", title: "Lounastapaamiset",  sub: "Asiakaslounaat kabinettiin — rauhallinen, edustava ympäristö."     },
];

/* ── testimonials ── */
const TESTIMONIALS = [
  { quote: "Yhtiömme kevätjuhla oli täydellinen — pienetkin yksityiskohdat oli mietitty kuin Michelin-paikassa. Vieraamme puhuvat siitä edelleen.",
    author: "Anna Lehtonen", role: "HR-johtaja, Konepaja Oy", rating: 5 },
  { quote: "Lounas on poikkeuksellisen tasalaatuinen. Tuomme asiakkaita Pripoliin viikoittain — emme ole kertaakaan joutuneet selittelemään.",
    author: "Mikko Virtanen", role: "Toimitusjohtaja, Satakunnan Asianajotoimisto", rating: 5 },
  { quote: "Kabinetti oli kuin oma yksityinen ravintola. Sommelier osasi yhdistää viinit tasolla, jota Helsingistäkään ei aina löydy.",
    author: "Sara Koivisto", role: "Partner, Nordic Capital Advisory", rating: 5 },
  { quote: "Seminaaritila taipui sataan vieraaseen ilman että kärsi tunnelma. Lavasovellus ja ruoka toimivat samaan tahtiin.",
    author: "Jukka Mäkinen", role: "Tapahtumapäällikkö, Prizztech", rating: 5 },
];

const CLIENT_LOGOS = [
  "Cargotec", "Sampo Rosenlew", "Prizztech", "Outokumpu", "STX Finland", "OP Pori", "Satakunnan Kansa", "Hella Lighting",
];

const STATS = [
  { n: "1 240+", label: "Yritystilaisuutta järjestetty" },
  { n: "20 v",   label: "Kokemusta fine diningista" },
  { n: "4.9",    label: "Google-arvosana, 612 arvostelua" },
  { n: "92 %",   label: "Vieraista palaa kuukauden sisään" },
];

window.PRIPOLI = { IMG, LUNCH_DAYS, TAG_LABELS, SPACES, EVENT_TYPES, TESTIMONIALS, CLIENT_LOGOS, STATS };
