// Clue, English cards and Roman Hindi cards. A colon pairs a Roman
// spelling with a concept for translation checks and semantic guessing.
const medium = `
echo goonj|cave canyon tunnel valley microphone stadium|pahaad:mountain awaaz:voice khaai:ravine taali:clap
border seema|passport fence customs map checkpoint visa|sarhad:boundary desh:country deewar:wall sipahi:soldier
secret raaz|vault diary whisper code recipe agent|taala:lock parda:curtain chaabi:key jasoos:spy
witness gawaah|camera courtroom signature accident jury testimony|adaalat:court saboot:evidence kasam:oath aankh:eye
departure ravaangi|platform luggage terminal farewell gate boarding|safar:journey rail:train judaai:separation gaadi:car
fortune kismat|lottery palm inheritance dice cookie horoscope|lakeer:line khazaana:treasure sitara:star daulat:wealth
rehearsal|costume script curtain orchestra ballet stage|naatak:play sangeet:music kalaakaar:artist naach:dance
reflection|mirror pond chrome glass thought lake|paani:water chehra:face roshni:light soch:thought
shelter panaah|harbour bunker tent umbrella refuge canopy|chhat:roof ghar:home gufa:cave chhaata:umbrella
signal ishaara|antenna traffic flare radio satellite whistle|jhanda:flag seeti:whistle dhuan:smoke batti:light
balance santulan|ledger scales rope bank gymnast bicycle|taraazu:scale hisaab:account sikka:coin rassi:rope
harvest fasal|tractor basket season wheat sickle vineyard|khet:field kisaan:farmer anaaj:grain gehun:wheat
drought sookha|reservoir desert crack famine cactus well|pyaas:thirst ret:sand paani:water baarish:rain
crown taaj|monarch dentist jewel throne champion royalty|raja:king rani:queen daant:tooth heera:diamond
spark chingaari|flint match engine romance lightning fireworks|aag:fire bijli:electricity patakha:fireworks pyaar:love
rescue bachaav|helicopter ladder coastguard raft ambulance rope|madad:help naav:boat aag:fire rassi:rope
midnight|owl clock dream strike curfew shadow|chaand:moon neend:sleep andhera:darkness bhoot:ghost
promise vaada|ring oath contract vow pledge engagement|shaadi:wedding kasam:oath bharosa:trust zubaan:tongue
rebellion bagaavat|protest flag revolution slogan prison riot|azaadi:freedom naara:slogan sena:army jhanda:flag
orbit|gravity planet spacecraft satellite eclipse comet|dharti:earth sooraj:sun chaand:moon taara:star
disguise bhes|mask wig detective costume makeup glasses|naqaab:veil chehra:face jasoos:spy daadhi:beard
fragrance khushboo|candle garden perfume bakery soap jasmine|gulaab:rose itr:perfume elaichi:cardamom phool:flower
summit shikhar|flag expedition peak conference climber treaty|pahaad:mountain neta:leader baraf:snow choti:peak
nostalgia|album cassette childhood reunion photograph vintage|yaad:memory bachpan:childhood nani:grandmother khilauna:toy
tide lehar|moon shore current harbour ocean sand|samundar:sea kinaara:shore naav:boat paani:water
suspicion shak|detective alibi fingerprint mystery clue rumour|chor:thief jhoot:lie jasoos:spy saboot:evidence
monsoon barsaat|traffic umbrella puddle thunder flood forecast|chai:tea pakora:fritter baadal:cloud kichad:mud
courtship|letter dance rose proposal dinner poetry|mohabbat:love tohfa:gift mulaqat:meeting angoothi:ring
melody dhun|whistle orchestra ringtone flute chorus lullaby|gaana:song saaz:instrument baansuri:flute sur:note
ceremony|ribbon medal graduation altar trophy ritual|phera:ritual shaadi:wedding pooja:prayer maala:garland
tribute|statue memorial speech portrait salute monument|yaad:memory phool:flower sammaan:honour geet:song
navigation|compass lighthouse chart satellite steering anchor|raasta:path naksha:map sitara:star disha:direction
bargain sauda|market auction discount price coupon negotiation|dukaan:shop bazaar:market paisa:money grahak:customer
illusion bhram|magician desert trick mirror theatre rainbow|jaadu:magic sapna:dream dhokha:deception aankh:eye
warning chetavni|alarm siren storm caution hazard forecast|khatra:danger laal:red ghanti:bell aag:fire
overtime|salary clock deadline office shift match|mehnat:effort kaam:work raat:night paisa:money
inheritance viraasat|will property heir family genes estate|zameen:land ghar:home beta:son daulat:wealth
horizon|sunset distance skyline ocean future mountain|aasmaan:sky dharti:earth kinaara:shore sooraj:sun
camouflage|soldier jungle uniform lizard pattern leopard|rang:color patta:leaf fauj:army baagh:tiger
suspense|thriller cliffhanger drumroll mystery silence tension|darr:fear raaz:secret kahaani:story kirdaar:character
renewal|spring passport licence lease subscription sunrise|naya:new phool:flower patta:leaf umeed:hope
temptation laalach|chocolate apple desire treasure sale dessert|sona:gold mithai:sweets paisa:money dil:heart
`;
const hard = `
pressure|diamond deadline cooker tyre exam altitude|dabaav:stress bhaap:steam khoon:blood hawa:air
charge|battery cavalry court invoice attack phone|bijli:electricity daam:price hamla:attack ilzaam:accusation
draft|breeze manuscript soldier beer sketch selection|hawa:air kaagaz:paper sipahi:soldier naksha:plan
current|river circuit trend news battery ocean|dhaara:stream bijli:electricity aaj:today lehar:wave
appeal|judge beauty charity verdict donation attraction|adaalat:court madad:help roop:beauty faisla:decision
gravity|orbit seriousness apple moon weight fall|dharti:earth bojh:burden seb:apple khaai:ravine
strike|bowling lightning clock union match baseball|bijli:lightning ghadi:clock mazdoor:worker hathauda:hammer
pitch|tent stadium tar salesman melody baseball|awaaz:voice maidaan:field gaana:song gend:ball
spring|mattress fountain season coil leap watch|paani:water phool:flower ghadi:clock uchhaal:bounce
reserve|bank forest bench fuel booking army|jungle:forest paisa:money kursi:seat sena:army
scale|fish mountain piano map weight ruler|taraazu:balance sur:note machhli:fish pahaad:mountain
character|novel alphabet costume actor password virtue|kahaani:story akshar:letter naatak:play imaan:honesty
bond|glue investment spy chemistry friendship family|rishta:relationship jasoos:spy dost:friend karz:debt
channel|television river tunnel radio message strait|nahar:canal khabar:news paani:water awaaz:voice
revolution|planet protest wheel uprising orbit industry|azaadi:freedom dharti:earth pahiya:wheel bagaavat:rebellion
cell|honeycomb battery prison phone tissue microscope|qaid:prison bijli:electricity khoon:blood shahad:honey
capital|city investment alphabet punishment empire money|dilli:delhi paisa:money akshar:letter sazaa:punishment
cast|plaster theatre fishing shadow spell iron|jaadu:magic machhli:fish naatak:play haath:hand
volume|book speaker cube sound litre library|awaaz:voice kitaab:book paani:water sangeet:music
key|piano island lock keyboard map answer|taala:lock sur:note naksha:map jawaab:answer
root|tree equation tooth ancestry cause underground|ped:tree daant:tooth zameen:ground parivaar:family
plot|garden conspiracy novel graph land film|zameen:land kahaani:story saazish:conspiracy khet:field
break|glass record rest dawn bone news|chhutti:holiday haddi:bone aaina:mirror subah:morning
match|flame wedding sport pair competition puzzle|shaadi:wedding jodi:pair jeet:victory aag:fire
bridge|river dentistry cards violin gap nose|daant:tooth nadi:river naak:nose taash:cards
light|feather bulb torch diet sunrise luggage|halka:weight diya:lamp pankh:feather roshni:glow
face|coin clock cliff expression mirror card|sikka:coin ghadi:clock pahaad:mountain aaina:mirror
bank|river loan memory account vault flight|nadi:river kinaara:shore karz:debt khata:account
point|needle compass score argument pencil decimal|sui:needle disha:direction ank:number nok:tip
jam|traffic toast guitar concert printer fruit|sadak:road gaadi:car phal:fruit sangeet:music
ring|telephone boxing planet marriage bell circle|shaadi:wedding ghanti:bell akhaada:arena ungli:finger
paper|exam forest newspaper scissors money contract|khabar:news kalam:pen paisa:money ped:tree
field|magnet crop stadium career research battle|kisaan:farmer gend:ball jung:war ghaas:grass
trail|comet detective mountain footprint smoke path|nishaan:mark dhuan:smoke raasta:path kadam:step
wave|ocean greeting radio stadium hair sound|haath:hand samundar:sea awaaz:voice baal:hair
vault|bank gymnast ceiling treasure jump tomb|sona:gold chhat:roof paisa:money taala:lock
frame|portrait bicycle glasses crime window structure|tasveer:picture chashma:glasses khidki:window ilzaam:accusation
bar|lawyer chocolate music prison metal counter|salaakh:rod sangeet:music vakil:lawyer sharaab:alcohol
cold|war shoulder ice virus trail winter|baraf:ice jung:war khaansi:cough naak:nose
run|marathon cricket election machine river stocking|daud:race gend:ball nadi:river neta:leader
lens|camera telescope eye microscope perspective glasses|aankh:eye nazar:vision tasveer:picture chashma:glasses
return|ticket tax tennis boomerang investment receipt|paisa:money safar:journey gend:ball karz:debt
`;
export const romanConcepts=new Map<string,string>();
function parse(text:string){
  return text.trim().split('\n').map(row=>{
    const [label,english,hindi]=row.split('|');
    const [meaning,topic=meaning]=label.split(' ');
    if(topic!==meaning)romanConcepts.set(topic,meaning);
    const hi=hindi.split(' ').map(pair=>{
      const [word,key]=pair.split(':');
      if(!romanConcepts.has(word))romanConcepts.set(word,key);
      return word;
    });
    return {topic,meaning,en:english.split(' '),hi};
  });
}
export const decks={casual:parse(medium),sharp:parse(hard)};
export const links=[...decks.casual,...decks.sharp];
