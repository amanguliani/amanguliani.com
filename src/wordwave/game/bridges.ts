// Extra readings for the cards that survive their original groups. A cue can
// bridge a text card, a translated concept, a compound, or a visible detail.
const bridges=new Map(`
identity passport fingerprint signature photograph face mask name licence id
evidence fingerprint camera witness photograph testimony detective footprint court jury clue crime
trial judge jury lawyer verdict witness oath courtroom court argument prison evidence
auction hammer bid price painting portrait sale buyer money art bargain
vacation beach passport suitcase luggage hotel ticket island plane flight booking
honeymoon wedding ring marriage bride island hotel trip flight travel love
proposal ring diamond rose love engagement marriage letter promise
anniversary wedding marriage date candle dinner flower cake gift celebration
midday clock shadow sun lunch time
midnight moon clock night owl sleep darkness dream star
eclipse sun moon shadow light orbit planet darkness
observatory star planet moon sky telescope comet satellite space
discovery scientist telescope microscope experiment research invention exploration
electricity lightning battery power bulb wire circuit current spark charge
compass direction north magnet map needle navigation route path
weather storm sun cloud rain thunder umbrella lightning forecast snow wind
harbour anchor port ship boat ocean sailor lighthouse sea water dock
coast lighthouse ocean wave beach shore sand shell tide sea
desert sand oasis camel cactus drought heat mirage
waterproof umbrella rain raincoat boot shelter roof
lifeguard rescue beach whistle pool water swimming ocean
emergency ambulance siren rescue hospital fire alarm danger police
firefighter ladder smoke water fire hose truck rescue helmet
thirst water glass drink well desert drought bottle
cooking flame kitchen knife recipe oven bread salt pan fire
picnic basket sandwich garden fruit lunch park grass
cafe coffee tea cup cake milk sugar pastry
birthday candle cake balloon gift party age celebration
festival lamp fireworks light colour color dance sweets parade music
cinema camera actor screen ticket popcorn director film drama
theatre actor stage curtain costume ticket script audience mask drama
concert music microphone guitar stage drum piano ticket orchestra singer stadium
broadcast radio television news camera microphone signal antenna satellite
communication letter phone mail message radio signal language code
journalist news camera newspaper interview microphone report story
library book page novel reading shelf story silence
writer pen keyboard ink paper novel letter story manuscript
artist brush painting portrait canvas colour color pencil sketch
selfie camera face phone mirror photograph picture
optics glasses lens microscope telescope mirror light eye vision
ivory elephant piano tooth teeth tusk
jewellery gold silver diamond pearl jewel ring necklace crown
knight sword shield horse castle armour king
empire king queen crown palace throne army war ruler
battle sword soldier army weapon victory flag shield war
champion trophy medal victory race winner competition sport match
olympics medal torch flag ceremony race athlete stadium sport
race finish track speed car horse runner start competition
referee whistle football foul match score game sport
stadium ticket crowd cricket football baseball team sport player match
circus clown lion elephant tent performer rope ring
aviation airport flight plane wing pilot sky runway take-off
transport car bus bicycle train plane taxi boat road traffic
commute train bus traffic bicycle office station road
railway station train platform track ticket tunnel bridge
construction brick building tower crane house ladder hammer roof wall
security lock key password safe alarm guard code vault camera
investment bank money gold stock bond market property profit
salary money bank work office job income pay
classroom school book teacher exam pencil student desk lesson
hospital doctor nurse medicine patient ambulance surgery illness mask
nature flower leaf tree forest garden river mountain animal
spring flower rain garden leaf season bloom
autumn leaf tree harvest season orange
freezing snow ice winter cold mountain frost
honey bee flower hive sweet sugar
pet dog cat animal fish bird
`.trim().split('\n').map(row=>{
  const [clue,...words]=row.split(' ');
  return [clue,new Set(words)] as const;
}));

const byConcept=new Map<string,Set<string>>();
for(const [clue,words] of bridges)for(const word of words){
  if(!byConcept.has(word))byConcept.set(word,new Set());
  byConcept.get(word)!.add(clue);
}

export const bridgeClues=[...bridges.keys()];
export function extraReadings(ideas:Iterable<string>){
  const clues=new Set<string>();
  for(const idea of ideas)for(const clue of byConcept.get(idea)??[])clues.add(clue);
  return clues;
}
