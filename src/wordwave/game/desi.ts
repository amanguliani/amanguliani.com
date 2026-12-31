// Roman Hindi for the table, with short English concepts for local ranking.
// Each group also has English and Duet companions for mixed boards.
const rows=`
parivaar|daadi:grandmother naana:grandfather maasi:aunt chacha:uncle bhaiya:brother behen:sister|parent cousin baby family|mother-in-law family-tree
shaadi|sehra:headdress lehenga:skirt baraat:procession dulha:groom dulhan:bride mandap:pavilion|bride ring groom wedding|bride-to-be newly-wed
diwali|patakha:fireworks rangoli:color diya:lamp phuljhadi:sparkler mithai:sweets lakshmi:wealth|light sweets lamp fireworks|well-lit gift-wrapped
holi|pichkari:water gulaal:powder gujiya:pastry thandai:drink rang:color gubbaara:balloon|water balloon powder rainbow|tie-dyed multi-coloured
bazaar|thela:cart dukaan:shop grahak:customer sikka:coin tarazu:scale thaila:bag|price shop vendor sale|half-price window-shopping
dhaba|lassi:yogurt kulcha:flatbread rajma:beans makhan:butter daal:lentil charpai:cot|bread truck butter highway|road-side home-cooked
tiffin|paratha:bread achaar:pickle poha:rice roti:flatbread sabzi:vegetable dabba:box|lunch box bread snack|home-made lunch-box
chaat|golgappa:snack tikki:patty papdi:cracker chutney:sauce imli:tamarind bhelpuri:snack|potato onion spice yogurt|mouth-watering street-food
halwai|jalebi:syrup rasmalai:cream laddoo:sweets peda:milk barfi:fudge gulabjamun:dessert|sugar milk dessert syrup|sugar-coated deep-fried
gali|kanche:marbles patang:kite gillidanda:stick pitthu:stones lattu:top kabaddi:wrestling|ball game lane children|hide-and-seek street-side
railgaadi|patri:track dibba:coach seeti:whistle kuli:porter safar:journey khidki:window|ticket platform train station|one-way round-trip
rasoi|kadhai:wok belan:roller chimta:tongs chulha:stove tawa:pan chakla:board|spoon stove knife bowl|home-cooked non-stick
mela|jhoola:swing madari:performer gudiya:doll gubbaara:balloon nautanki:theatre khilona:toy|ride ticket crowd tent|merry-go-round open-air
baarish|pakora:fritter chhaata:umbrella keechad:mud boond:drop baadal:cloud bijli:lightning|cloud umbrella thunder puddle|rain-soaked water-resistant
pooja|aarti:prayer agarbatti:incense prasad:offering ghanti:bell tilak:mark mandir:temple|bell flower temple lamp|hand-folded sweet-smelling
khel|ballebaaz:batsman gendbaaz:bowler chhakka:six chauka:four maidan:field khiladi:player|bat ball stadium cricket|world-cup last-minute
`.trim()

const more=`
filmi|nautanki:theatre ada:style jalwa:glamour dhamaaka:explosion tamasha:spectacle taali:applause|actor star screen drama|larger-than-life big-screen
bollywood|sholay:embers lagaan:tax deewaar:wall dangal:wrestling swades:homeland dostana:friendship|camera movie actor song|box-office silver-screen
sangeet|dholak:drum shehnai:flute baansuri:flute sitar:guitar tabla:drum harmonium:keyboard|song rhythm dance instrument|high-pitched live-music
baraat|ghodi:mare baaja:band pagdi:turban naach:dance dulha:groom dhol:drum|horse dance band flower|well-dressed drum-beat
shringar|kaajal:eyeliner bindi:dot jhumka:earring choodi:bangle mehndi:henna paayal:anklet|mirror beauty jewelry makeup|hand-painted gold-plated
chuski|adrak:ginger kulhad:cup elaichi:cardamom chai:tea cheeni:sugar doodh:milk|tea cup steam kettle|piping-hot tea-time
nukkad|paan:betel rickshaw:taxi tapri:stall samosa:snack akhbaar:newspaper chai:tea|corner street tea shop|street-side take-away
dilli|chandnichowk:market laalqila:fort yamuna:river qutubminar:tower chhole:chickpeas rajpath:avenue|capital fort monument parliament|old-town red-brick
mumbai|vadapav:snack dabbawala:courier ganpati:festival juhu:beach bandra:suburb chawl:apartment|beach sea train film|rush-hour sea-facing
punjab|bhangra:dance sarson:mustard lassi:yogurt phulkari:embroidery giddha:dance makki:corn|wheat field farmer drum|home-grown hand-woven
gujarat|garba:dance dhokla:snack dandiya:sticks fafda:cracker undhiyu:vegetable khandvi:roll|dance kite salt snack|hand-clap nine-night
rajasthan|jaipur:city oont:camel pagdi:turban kathputli:puppet jaisalmer:fort registan:desert|desert palace sand camel|sand-coloured sun-baked
dakshin|masaladosa:crepe idli:cake sambhar:stew rasam:soup uttapam:pancake nariyal:coconut|rice coconut coffee banana|rice-based south-indian
tyohar|rakhi:bracelet lohri:bonfire onam:harvest baisakhi:spring navratri:dance dussehra:victory|celebration family sweets holiday|gift-wrapped get-together
mohalla|padosi:neighbor gali:lane chhat:roof kirana:grocery chowk:crossing darwaaza:door|street house neighbor gate|door-to-door next-door
sardi|razaai:blanket alaav:fire moongfali:peanut gajak:brittle kohra:fog oon:wool|blanket fog coat fire|ice-cold wool-lined
`.trim()

const challenge=`
jugaad|rassi:rope taar:wire keel:nail panaa:wrench auzaar:tool tarkeeb:idea|repair fix shortcut invention|do-it-yourself quick-fix
yaadein|bachpan:childhood tasveer:picture khat:letter khushboo:scent kahaani:story nishaan:mark|memory photo album school|long-lost old-fashioned
ishq|dil:heart dhadkan:heartbeat gulaab:rose shayari:poetry chaand:moon vaada:promise|heart rose moon letter|heart-shaped love-letter
taqdeer|kismat:luck lakeer:line sitara:star sikka:coin paasa:dice kundli:horoscope|star chance palm fortune|lucky-draw coin-toss
dosti|yaar:friend adda:hangout raaz:secret masti:fun bharosa:trust saath:company|trust secret team bond|life-long side-by-side
hungama|shor:noise bheed:crowd seeti:whistle jhagda:fight dharna:protest halla:uproar|crowd noise fight protest|full-blast loud-mouth
chunaav|neta:leader jhanda:flag vaada:promise sabha:assembly kursi:chair naara:slogan|vote leader party campaign|door-to-door close-call
kachehri|vakil:lawyer gawaah:witness saboot:evidence faisla:decision insaaf:justice ilzaam:accusation|judge court trial crime|cross-examination eye-witness
darbaar|raja:king rani:queen takht:throne taaj:crown wazir:minister sipahi:soldier|palace king throne sword|gold-plated high-ranking
jung|talwaar:sword dhaal:shield teer:arrow sena:army kaman:bow seema:border|battle army shield victory|front-line cease-fire
mehfil|ghazal:poem shayar:poet taali:applause sur:melody samaa:atmosphere mehmaan:guest|poem singer song audience|live-music late-night
safar|manzil:destination raasta:road musafir:traveler mod:turn thakaan:fatigue saamaan:luggage|map road ticket bag|one-way long-distance
barkat|khazana:treasure sona:gold chaandi:silver dhan:wealth tijori:vault munafa:profit|gold silver money profit|well-off hard-earned
pardes|aasmaan:sky hawaaijahaz:airplane videsh:abroad doori:distance sarhad:border ghar:house|plane passport border home|long-distance far-away
tadka|rai:mustard jeera:cumin hing:asafoetida lehsun:garlic mirch:chili ghee:butter|oil pan spice heat|red-hot home-cooked
khoj|jaasoos:detective suraag:clue paheli:riddle chaabi:key naksha:map raaz:secret|detective mystery key map|well-hidden top-secret
`.trim()

export const desiConcepts=new Map<string,string>()
function parse(rows:string){
  return rows.split('\n').map(line=>{
    const [topic,cards,en,duet]=line.split('|')
    const hi=cards.split(' ').map(pair=>{
      const [word,concept]=pair.split(':')
      desiConcepts.set(word,concept)
      return word
    })
    return {topic,meaning:topic,hi,en:en.split(' '),duet:duet.split(' ')}
  })
}
const easy=parse(rows),casual=parse(more),sharp=parse(challenge)
export const desiDecks={easy,casual:[...easy,...casual],sharp:[...casual,...sharp]}
