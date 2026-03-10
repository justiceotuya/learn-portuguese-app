export interface ParsedChapter {
  chapterNumber: number;
  title: string;
  content?: string;
  vocabulary: { word: string; translation: string }[];
  quizQuestions: { question: string; options: string[]; correctIndex: number }[];
  dragDropItems: { sentence: string; words: string[] }[];
}

const UNIDADES = [
  { num: 0, title: "Vamos começar?" },
  { num: 1, title: "Olá! Eu sou a Ana." },
  { num: 2, title: "A tua amiga é muito simpática!" },
  { num: 3, title: "Vamos almoçar?" },
  { num: 4, title: "A vossa casa fica longe?" },
  { num: 5, title: "Como vai estar o tempo?" },
  { num: 6, title: "Estás melhor?" },
  { num: 7, title: "Quantos anos fazes?" },
  { num: 8, title: "Passei férias em Cabo Verde." },
];

const CONTENT_BY_CHAPTER: Record<number, string> = {
  0: "Introduction to Portuguese: basic info about the language and Portugal, useful words and expressions, the Portuguese alphabet.",
  1: "Greetings, introductions, asking for personal info (name, nationality, origin, profession, age, marital status, residence, languages). Grammar: ser, ter, chamar-se, -ar verbs.",
  2: "Asking and giving info about people, describing people, expressing opinions, defining relationships, classroom objects. Grammar: ser/estar, possessives, demonstratives.",
  3: "Ordering at restaurants, understanding menus, talking about daily routines, food habits, telling the time, accepting/refusing invitations. Grammar: Queria..., -ir verbs, costumar + infinitivo.",
  4: "Location, transport, describing spaces, furniture, housing ads, invitations. Grammar: vir, poder, querer, comparative, estar a + infinitivo.",
  5: "Weather, seasons, future plans, clothes and shopping. Grammar: dar, fazer, trazer, ir + infinitivo, comparatives.",
  6: "Health, symptoms, giving advice, healthy habits, booking appointments. Grammar: Imperative, doer, ter de, precisar de.",
  7: "Festivals and celebrations, wishes, invitations, traditions. Grammar: tão/tanto, indefinites, temporal markers.",
  8: "Past events, travel, experiences. Grammar: Pretérito Perfeito Simples (regular and irregular), já/ainda não.",
};

const VOCAB_BY_CHAPTER: Record<number, { word: string; translation: string }[]> = {
  0: [
    { word: "Olá", translation: "Hello" },
    { word: "Bom dia", translation: "Good morning" },
    { word: "Boa tarde", translation: "Good afternoon" },
    { word: "Boa noite", translation: "Good night" },
    { word: "Adeus", translation: "Goodbye" },
    { word: "Até logo", translation: "See you later" },
    { word: "Obrigado/Obrigada", translation: "Thank you" },
    { word: "De nada", translation: "You're welcome" },
    { word: "Muito prazer", translation: "Nice to meet you" },
    { word: "Tudo bem?", translation: "How are you?" },
  ],
  1: [
    { word: "chamar-se", translation: "to be called" },
    { word: "morar", translation: "to live" },
    { word: "estudar", translation: "to study" },
    { word: "trabalhar", translation: "to work" },
    { word: "falar", translation: "to speak" },
    { word: "nome", translation: "name" },
    { word: "nacionalidade", translation: "nationality" },
    { word: "profissão", translation: "profession" },
    { word: "país", translation: "country" },
    { word: "cidade", translation: "city" },
    { word: "economista", translation: "economist" },
    { word: "professor", translation: "teacher" },
  ],
  2: [
    { word: "família", translation: "family" },
    { word: "amigo", translation: "friend" },
    { word: "pai", translation: "father" },
    { word: "mãe", translation: "mother" },
    { word: "irmão", translation: "brother" },
    { word: "irmã", translation: "sister" },
    { word: "simpático", translation: "nice" },
    { word: "objetos", translation: "objects" },
    { word: "sala de aula", translation: "classroom" },
    { word: "tempos livres", translation: "free time" },
  ],
  3: [
    { word: "refeições", translation: "meals" },
    { word: "rotinas", translation: "routines" },
    { word: "horas", translation: "hours" },
    { word: "alimentação", translation: "food" },
    { word: "bebidas", translation: "drinks" },
    { word: "dia", translation: "day" },
    { word: "semana", translation: "week" },
    { word: "dias da semana", translation: "days of the week" },
    { word: "partes do dia", translation: "parts of the day" },
  ],
  4: [
    { word: "casa", translation: "house" },
    { word: "cidade", translation: "city" },
    { word: "transportes", translation: "transport" },
    { word: "eventos", translation: "events" },
    { word: "mobiliário", translation: "furniture" },
    { word: "lojas", translation: "shops" },
  ],
  5: [
    { word: "tempo livre", translation: "free time" },
    { word: "vestuário", translation: "clothing" },
    { word: "estações do ano", translation: "seasons" },
    { word: "estado do tempo", translation: "weather" },
    { word: "meses", translation: "months" },
    { word: "cores", translation: "colours" },
    { word: "férias", translation: "holidays" },
  ],
  6: [
    { word: "saúde", translation: "health" },
    { word: "hábitos", translation: "habits" },
    { word: "saudável", translation: "healthy" },
    { word: "corpo humano", translation: "human body" },
    { word: "sintomas", translation: "symptoms" },
  ],
  7: [
    { word: "festas", translation: "parties" },
    { word: "celebrações", translation: "celebrations" },
    { word: "festivais", translation: "festivals" },
    { word: "tradições", translation: "traditions" },
  ],
  8: [
    { word: "férias", translation: "holidays" },
    { word: "viagens", translation: "travel" },
    { word: "viagem", translation: "trip" },
    { word: "locais de interesse", translation: "places of interest" },
  ],
};

const QUIZ_BY_CHAPTER: Record<number, { question: string; options: string[]; correctIndex: number }[]> = {
  0: [
    { question: "How do you say 'Hello' in Portuguese?", options: ["Adeus", "Olá", "Bom dia", "Obrigado"], correctIndex: 1 },
    { question: "How do you say 'Good morning'?", options: ["Boa noite", "Boa tarde", "Bom dia", "Até logo"], correctIndex: 2 },
    { question: "What does 'Muito prazer' mean?", options: ["Goodbye", "Thank you", "Nice to meet you", "How are you?"], correctIndex: 2 },
  ],
  1: [
    { question: "What does 'chamar-se' mean?", options: ["to live", "to be called", "to work", "to study"], correctIndex: 1 },
    { question: "What does 'morar' mean?", options: ["to speak", "to live", "to eat", "to drink"], correctIndex: 1 },
    { question: "Respond to 'Boa tarde, como está?'", options: ["Até amanhã", "Bem, obrigada", "Muito prazer", "Obrigado"], correctIndex: 1 },
    { question: "How do you say 'This is Mário' when meeting someone?", options: ["Sou a Ana", "Muito prazer", "Até logo", "Como se chama?"], correctIndex: 1 },
  ],
  2: [
    { question: "What does 'família' mean?", options: ["friend", "family", "city", "country"], correctIndex: 1 },
    { question: "What does 'simpático' mean?", options: ["sad", "nice", "angry", "tired"], correctIndex: 1 },
  ],
  3: [
    { question: "What does 'refeições' mean?", options: ["drinks", "meals", "hours", "days"], correctIndex: 1 },
    { question: "What does 'bebidas' mean?", options: ["food", "drinks", "meals", "water"], correctIndex: 1 },
    { question: "What does 'rotinas' mean?", options: ["meals", "routines", "hours", "days"], correctIndex: 1 },
  ],
  4: [
    { question: "What does 'mobiliário' mean?", options: ["house", "furniture", "transport", "shop"], correctIndex: 1 },
  ],
  5: [
    { question: "What does 'vestuário' mean?", options: ["weather", "clothing", "holidays", "months"], correctIndex: 1 },
  ],
  6: [
    { question: "What does 'saudável' mean?", options: ["sick", "healthy", "tired", "sad"], correctIndex: 1 },
  ],
  7: [
    { question: "What does 'tradições' mean?", options: ["parties", "traditions", "food", "music"], correctIndex: 1 },
  ],
  8: [
    { question: "What does 'locais de interesse' mean?", options: ["holidays", "travel", "places of interest", "hotels"], correctIndex: 2 },
  ],
};

const DRAG_DROP_BY_CHAPTER: Record<number, { sentence: string; words: string[] }[]> = {
  0: [
    { sentence: "Bom dia!", words: ["Bom", "dia", "!"] },
    { sentence: "Até logo!", words: ["Até", "logo", "!"] },
    { sentence: "Boa noite!", words: ["Boa", "noite", "!"] },
  ],
  1: [
    { sentence: "Eu chamo-me Ana.", words: ["Eu", "chamo-me", "Ana", "."] },
    { sentence: "Onde moras?", words: ["Onde", "moras", "?"] },
    { sentence: "Este é o nosso colega João.", words: ["Este", "é", "o", "nosso", "colega", "João", "."] },
    { sentence: "Qual é a nacionalidade do teu amigo?", words: ["Qual", "é", "a", "nacionalidade", "do", "teu", "amigo", "?"] },
  ],
  2: [
    { sentence: "A minha família é grande.", words: ["A", "minha", "família", "é", "grande", "."] },
    { sentence: "Ela é muito simpática.", words: ["Ela", "é", "muito", "simpática", "."] },
    { sentence: "Como se chama o irmão da Clara?", words: ["Como", "se", "chama", "o", "irmão", "da", "Clara", "?"] },
  ],
  3: [
    { sentence: "Que horas são?", words: ["Que", "horas", "são", "?"] },
    { sentence: "Quero beber água.", words: ["Quero", "beber", "água", "."] },
  ],
  4: [
    { sentence: "A vossa casa fica longe?", words: ["A", "vossa", "casa", "fica", "longe", "?"] },
  ],
  5: [
    { sentence: "Como vai estar o tempo?", words: ["Como", "vai", "estar", "o", "tempo", "?"] },
  ],
  6: [
    { sentence: "Estás melhor?", words: ["Estás", "melhor", "?"] },
  ],
  7: [
    { sentence: "Quantos anos fazes?", words: ["Quantos", "anos", "fazes", "?"] },
  ],
  8: [
    { sentence: "Passei férias em Cabo Verde.", words: ["Passei", "férias", "em", "Cabo", "Verde", "."] },
  ],
};

export function getChaptersFromPdf(): ParsedChapter[] {
  return UNIDADES.map((u) => ({
    chapterNumber: u.num,
    title: u.title,
    content: CONTENT_BY_CHAPTER[u.num],
    vocabulary: VOCAB_BY_CHAPTER[u.num] ?? [],
    quizQuestions: QUIZ_BY_CHAPTER[u.num] ?? [],
    dragDropItems: DRAG_DROP_BY_CHAPTER[u.num] ?? [],
  }));
}

