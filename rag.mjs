export const passages = [
  { id: "hours", title: "Cedar Loop hours", text: "Cedar Loop opens at 8:00 a.m. and closes at 6:00 p.m. every day. The last entry is at 5:15 p.m." },
  { id: "water", title: "Water refill stations", text: "Visitors can refill drinking water at the visitor center or the Pine Junction shelter. There are no refill stations beyond Pine Junction." },
  { id: "dogs", title: "Dogs on trails", text: "Dogs on a leash are allowed on Cedar Loop. Dogs are prohibited on Marsh Boardwalk because it is a wildlife refuge." },
  { id: "camping", title: "Juniper campground", text: "Overnight camping is only allowed at Juniper Campground. A reservation is required, and check-in begins at 2:00 p.m." },
  { id: "access", title: "Accessible route", text: "Lake View Path is a paved, wheelchair-accessible route. It starts at the east parking lot and ends at the lake overlook." },
  { id: "shuttle", title: "Weekend shuttle", text: "The free weekend shuttle runs from the visitor center to the east parking lot. The first shuttle leaves at 9:00 a.m. and the last leaves at 4:30 p.m." },
  { id: "tickets", title: "Parking passes", text: "A day parking pass costs five dollars per vehicle. Visitors can buy a pass at the visitor center desk." }
];

const stopWords = new Set("a an and are as at be can could did do does for from how i in is it me of on or please should tell that the to was were what when where which who will with would you".split(" "));
const aliases = { closes: "close", opens: "open", closing: "close", opening: "open", stations: "station", dogs: "dog", refills: "refill", trails: "trail", passes: "pass" };

function terms(text) {
  return new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter(word => !stopWords.has(word))
    .map(word => Object.hasOwn(aliases, word) ? aliases[word] : word));
}

const index = passages.map(passage => ({
  passage, title: terms(passage.title), body: terms(passage.text)
}));

const idf = new Map();
for (const { title, body } of index) {
  for (const term of new Set([...title, ...body])) {
    idf.set(term, (idf.get(term) ?? 0) + 1);
  }
}

export function retrieve(question, limit = 3) {
  const query = [...terms(question)];
  if (!query.length) return [];
  const ranked = index.map(({ passage, title, body }) => {
    let score = 0;
    let matches = 0;
    for (const term of query) {
      const weight = Number(title.has(term)) * 2 + Number(body.has(term));
      if (weight === 0) continue;
      const rarity = 1 + Math.log((index.length + 1) / (idf.get(term) + 1));
      score += weight * rarity;
      matches += 1;
    }
    return { ...passage, score, matches };
  }).filter(({ matches }) => matches >= Math.ceil(query.length * 0.6))
    .sort((a, b) => b.score - a.score);

  const minimumScore = (ranked[0]?.score ?? 0) / 2;
  return ranked.filter(({ score }) => score >= minimumScore).slice(0, limit);
}

export function buildPrompt(question, sources) {
  const context = sources.map(({ text }) => text).join("\n\n");
  return "Answer the question based on the context.\n\nContext: " + context + "\n\nQuestion: " + question + "\nAnswer:";
}
