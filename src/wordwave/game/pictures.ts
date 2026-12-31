import {details} from './scenes.ts';
import type {Pack} from './packs.ts';

// Each picture has three caption variants and one stable asset.
// Captions are available to screen readers and appear after a card is played.
const rows=`
orbit antariksh gravity|rocket:yaan:lift-off moon:chaand:half-moon earth:dharti:round-the-world planet:grah:ring-shaped sun:sooraj:solar-powered star:taara:five-pointed
ocean samundar tide|dolphin:dolphin:deep-sea fish:machhli:fresh-caught boat:naav:wind-powered wave:lehar:fast-flowing shell:seepi:pearl-white crab:kekda:hard-shelled
monsoon barsaat forecast|rain:baarish:rain-soaked umbrella:chhaata:water-resistant lightning:bijli:high-voltage cloud:baadal:grey-white rainbow:indradhanush:multi-coloured drop:boond:water-based
melody dhun rhythm|drum:dhol:rhythm-driven guitar:gitaar:six-string piano:baaja:black-and-white microphone:mike:sing-along headphones:headphone:noise-cancelling trumpet:turhi:brass-plated
royalty shaahi succession|crown:taaj:jewel-encrusted castle:kila:fairy-tale diamond:heera:double-edged sword:talwaar:bullet-proof shield:dhaal:well-armoured horse:ghoda:four-legged
wedding shaadi promise|ring:angoothi:diamond-studded bouquet:guldasta:hand-picked cake:cake:three-tiered letter:chitthi:hand-written heart:dil:heart-shaped dance:naach:well-dressed
wildlife jungle camouflage|tiger:baagh:black-striped lion:sher:mane-covered elephant:haathi:long-nosed monkey:bandar:tree-dwelling snake:saanp:cold-blooded lizard:chhipkali:fast-moving
flight udaan lift|plane:jahaaz:long-haul kite:patang:high-flying eagle:cheel:sharp-eyed balloon:gubbaara:lighter-than-air butterfly:titli:multi-hued feather:pankh:feather-light
winter sardi freeze|snowman:putla:snow-covered ice:baraf:below-zero gloves:dastaane:wool-lined scarf:muffler:hand-knitted skis:ski:cross-country mountain:pahaad:snow-capped
breakfast naashta sunrise|egg:anda:hard-boiled bread:roti:fresh-baked milk:doodh:low-fat tea:chai:home-brewed pancakes:cheela:pan-fried honey:shahad:golden-brown
harvest fasal yield|wheat:gehun:farm-grown corn:bhutta:sun-dried tractor:tractor:heavy-duty carrot:gajar:home-grown potato:aloo:deep-fried tomato:tamatar:vine-ripened
classroom paathshaala grade|books:kitaab:well-read pencil:pencil:fine-tipped backpack:basta:zip-up ruler:paimaana:inch-long graduation:degree:well-educated school:vidyaalay:after-school
travel safar departure|train:rail:round-trip bicycle:cycle:two-wheeler taxi:gaadi:pick-up bus:bus:double-decker suitcase:samaan:carry-on map:naksha:turn-by-turn
secret raaz security|key:chaabi:lock-up lock:taala:high-security spy:jasoos:under-cover eye:aankh:wide-eyed silence:chup:hush-hush diary:daayari:leather-bound
night raat dream|owl:ullu:night-loving sleep:neend:half-asleep bed:palang:king-size candle:mombatti:slow-burning bat:chamgaadar:upside-down torch:mashaal:battery-powered
garden bageecha bloom|sunflower:surajmukhi:sun-loving rose:gulaab:fresh-cut tree:ped:deep-rooted bee:madhumakkhi:hard-working seedling:paudha:slow-growing plant:gamla:indoor-grown
competition muqaabla field|football:football:kick-off cricket:balla:all-rounder trophy:inaam:runner-up tennis:gend:tie-break boxing:mukka:knock-down medal:padak:first-place
dessert mithai temptation|donut:donut:sugar-coated chocolate:chocolate:bite-sized lollipop:toffee:rainbow-coloured cookie:biscuit:home-baked icecream:kulfi:ice-cold cupcake:muffin:hand-made
fire aag spark|flame:shola:red-hot extinguisher:agniyantra:fire-fighting volcano:jwalamukhi:lava-filled wood:lakdi:rough-cut firetruck:damkal:high-speed firecracker:patakha:short-fused
health sehat recovery|pill:dawa:slow-release syringe:sui:single-use stethoscope:doctor:high-tech hospital:aspataal:walk-in ambulance:ambulance:life-saving bandage:patti:first-aid
time samay deadline|alarm:ghadi:wake-up hourglass:ret:time-lapse calendar:taareekh:year-round watch:kalai:wrist-worn clock:pendulum:old-fashioned stopwatch:daud:split-second
treasure khazaana fortune|money:paisa:well-off coin:sikka:gold-plated cash:note:hard-earned bank:bank:interest-free pig:sooar:pink-skinned dice:paasa:high-stakes
fruit phal juice|apple:seb:apple-red orange:santara:sweet-sour grapes:angoor:seed-free watermelon:tarbooz:water-rich banana:kela:banana-shaped mango:aam:sun-ripened
workshop auzaar repair|hammer:hathauda:hard-hitting wrench:pana:open-ended screwdriver:penchkas:flat-head saw:aari:razor-sharp ladder:seedhi:step-by-step gear:purza:well-oiled
`;
export const pictures:Record<string,string>={};
export const pictureConcepts=new Map<string,string>();
export const primaryThemes=rows.trim().split('\n').map(row=>{
  const [labels,items]=row.split('|');
  const [meaning,topic,hard]=labels.split(' ');
  const group:Record<Pack,string[]>={en:[],duet:[],hi:[]};
  for(const item of items.split(' ')){
    const [en,hi,duet]=item.split(':');
    for(const [pack,word] of Object.entries({en,hi,duet})){
      group[pack as Pack].push(word);
      pictures[word]='/wordwave/scenes-v2/'+en+'.webp';
      pictureConcepts.set(word,en);
    }
  }
  return {...group,meaning,topic,hard};
});

const concept=(word:string)=>pictureConcepts.get(word)??word;
export const sceneAlt=(word:string)=>details.get(concept(word))?.alt??word;
export const sceneTags=(word:string)=>details.get(concept(word))?.tags??[];

// The same image can belong to several clue groups. A keyboard made of a
// wave belongs to both ocean and music, for example. All three captions must
// still address the same art even on a board with mixed word packs.
const secondReadings=`
music sangeet concert
reading padhaai literature
space brahmaand galaxy
sailing nauka voyage
wings pankh airborne
waterfall jharna cascade
paper kaagaz fold
home makaan residence
sun suraj dawn
melting pighalna thaw
love pyaar affection
mountain parvat altitude
circus kartab spectacle
glass kaanch transparent
flowers phool bloom
bird pakshi aviary
moon chandrama lunar
climb chadhna ascent
door darwaaza entrance
miniature chhota scale
wheels pahiya rotation
beach kinaara coast
stars sitaare starlight
forest van woodland
summer garmi tropical
growth vikaas sprout
speed raftaar velocity
rescue bachaav emergency
tower minaar height
vision nazar sight
wind hawa breeze
sharp dhaar edge
gold sona gilded
clouds baadal sky
`;
const captions=new Map(primaryThemes.flatMap(group=>group.en.map((en,i)=>[en,{en,hi:group.hi[i],duet:group.duet[i]}] as const)));
const makeTheme=(meaning:string,topic:string,hard:string,base:string[]=[])=>{
  const tags=[...details].filter(([,d])=>d.tags.includes(meaning)).map(([id])=>id);
  const cards=[...new Set([...base,...tags])].map(id=>captions.get(id)!);
  return {meaning,topic,hard,en:cards.map(c=>c.en),hi:cards.map(c=>c.hi),duet:cards.map(c=>c.duet)};
};
export const pictureThemes=[
  ...primaryThemes.map(t=>makeTheme(t.meaning,t.topic,t.hard,t.en)),
  ...secondReadings.trim().split('\n').map(row=>{
    const [meaning,topic,hard]=row.split(' ');
    return makeTheme(meaning,topic,hard);
  })
];
const associations=new Map<string,Set<string>>();
for(const t of pictureThemes){
  for(const alias of [t.meaning,t.topic,t.hard]){
    const matches=associations.get(alias)??new Set<string>();
    for(const id of t.en)matches.add(id);
    associations.set(alias,matches);
  }
}
for(const [id,{tags}] of details)for(const tag of tags){
  const matches=associations.get(tag)??new Set<string>();
  matches.add(id);associations.set(tag,matches);
}
export const depicts=(word:string,clue:string)=>!!associations.get(clue)?.has(concept(word));
