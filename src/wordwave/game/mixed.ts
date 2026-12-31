import {desiConcepts} from './desi.ts';
import {links} from './connections.ts';
import {themes} from './deck.ts';
import {hindiKeyword, hindiThemes, romanize} from './hindi.ts';

// Pair each Hindi theme with familiar English cards. These are related words,
// not automatic translations of the Hindi cards in that row.
const companions = new Map(`
baarish cloud umbrella storm puddle rainbow thunder
aasmaan moon star sun cloud rainbow plane
jungle monkey elephant tiger snake leopard deer
samudra dolphin wave pearl shell whale shark
diwali lamp candle sweets fireworks light
holi water color balloon powder
shaadi ring dress bride flower cake
phal apple banana orange grape lemon cherry
sabzi tomato pea carrot potato onion
naashta toast egg milk cereal juice waffle
rasoi spoon pan stove knife plate oven
masala pepper ginger chili salt
mithai sugar dessert sweets pudding
chaat potato yogurt snack spice
cricket ball bat field wicket team stadium
school book teacher class bell desk pencil
sangeet guitar piano drum song violin singer
film camera screen popcorn ticket actor director
ghar door roof window room wall
neend dream bed blanket pillow night
sardi snow glove scarf coat ice
garmi sun pool beach heat fan
bageecha flower leaf grass seed bee
pakshi nest feather parrot wing eagle owl
khet tractor seed corn wheat soil
gaon farm well cow field
shahar bridge shop building street bus road
safar train plane map passport hotel suitcase
pahaad peak rock snow trail climb
nadi water bridge boat fish stream
registaan camel sand cactus dune dust
shareer hand tooth ear mouth leg
kapde shirt hat shoe dress scarf coat
gehne gold silver ring jewel diamond
raja crown palace queen sword castle
khilauna doll ball kite puzzle robot
aspataal doctor nurse needle medicine bed ambulance
tyohaar light gift dance music sweets
parivaar mother father sister brother child
samay clock watch hour minute calendar
pyaar heart rose letter gift kiss
aag smoke heat wood flame spark
likhna pen pencil paper ink letter
bhojan bread rice salt cheese plate
jaanvar dog cat goat horse rabbit bear
udaan plane bird wing balloon eagle kite
meetha honey sugar cake candy chocolate
khatta lemon lime pickle yogurt
laal apple rose tomato cherry blood
hara leaf tree grass frog pea
peela sun banana lemon gold cheese
safed cloud milk snow paper tooth
taala key door chest safe
khareedari cart bag price shop mall
keede bee ant fly bug
antariksh rocket moon planet star satellite
snaan soap water towel bubble tub
furniture bed chair table desk shelf
gol wheel ball orange coin ring
`.trim().split('\n').map(line=>{
  const [name,...cards]=line.split(' ');
  return [name,cards] as const;
}));
const latin=(s:string)=>(romanize(s)??s).toLowerCase();
const englishWords=new Set([...themes.flatMap(row=>row.slice(1)),...[...companions.values()].flat()]
  .filter(w=>hindiKeyword(w)===w));
const englishVocab=new Set([...themes.flat(),...englishWords]);
export const hindiCards=new Set(hindiThemes.flatMap(row=>row.slice(1)).map(latin)
  .filter(w=>!englishVocab.has(w)&&w!==hindiKeyword(w)&&w!=='diary'&&w!=='pair'));
export const mixedThemes=hindiThemes.map(([name,...row])=>{
  const topic=latin(name), meaning=hindiKeyword(name);
  const hi=row.map(latin).filter(w=>hindiCards.has(w)&&hindiKeyword(w)!==meaning&&
    hindiKeyword(w)!==meaning+'s'&&hindiKeyword(w)+'s'!==meaning);
  const en=(companions.get(topic)??[]).filter(w=>w!==meaning&&englishWords.has(w));
  return {topic,meaning,hi,en};
}).filter(t=>t.hi.length&&t.en.length);

for(const row of links)for(const w of row.hi)if(w!=='jungle')hindiCards.add(w);

for(const w of desiConcepts.keys())hindiCards.add(w);
