// Each row is a broad clue, optional Roman Hindi companions, then narrower
// readings. Only the words AFTER each narrower clue are English cards.
const easy = `
fruit aam seb|tropical mango pineapple papaya guava coconut lychee kiwi passionfruit banana jackfruit|orchard apple pear peach plum cherry apricot nectarine quince orange lemon lime grapefruit
produce tamatar gaajar|vegetable carrot cabbage potato broccoli cauliflower pea spinach lettuce celery cucumber onion garlic radish leek beetroot asparagus|salad tomato avocado pepper olive basil dressing crouton vinegar arugula feta sprout
bakery roti makkhan|bread toast bun loaf baguette bagel roll pretzel sourdough rye crust yeast dough|pastry croissant muffin cupcake donut brownie cookie tart eclair pie cake strudel scone
breakfast anda doodh|morning oatmeal cereal granola yogurt pancake waffle bacon sausage egg butter jam syrup|cafe coffee tea juice milk cocoa smoothie latte mocha espresso cappuccino mug
dessert kheer kulfi|frozen sorbet sundae popsicle gelato scoop cone float parfait slush sherbet|sweet pudding caramel candy chocolate marshmallow custard jelly fudge toffee truffle cheesecake honey
dinner thaali daal|meal pizza pasta burger soup rice steak sandwich taco noodle dumpling curry stew burrito kebab|table fork knife spoon napkin plate bowl glass cup tray pitcher saucer chopsticks jug
kitchen chulha belan|appliance blender oven stove fridge freezer toaster kettle mixer microwave grill cooker dishwasher|utensil spatula whisk ladle grater tongs peeler sieve colander pan pot skillet
seasoning namak mirch|herb sage thyme mint parsley rosemary cilantro dill oregano chive basil|spice cinnamon nutmeg paprika pepper ginger cumin clove turmeric cardamom saffron mustard chili
clothing kameez saari|outfit shirt pants skirt dress jeans shorts sweater jacket blouse vest suit uniform coat|accessory belt scarf glove mitten hat cap tie sock buckle button zipper
footwear joota kadam|shoe sneaker sandal boot slipper heel cleat clog moccasin loafer trainer lace sole|feet toe ankle arch footprint sock toenail step kick stomp walk run
bedroom takiya chaadar|sleep pillow blanket mattress sheet quilt bed dream nap yawn snore pajamas teddy|furniture dresser wardrobe nightstand mirror chest stool drawer lamp desk chair shelf
bathroom saabun tauliya|wash soap shampoo sponge shower towel sink bathtub faucet drain bubble foam water|grooming toothbrush toothpaste comb brush razor floss lotion perfume powder deodorant
house chhat khidki|room kitchen lounge bathroom bedroom attic basement garage hallway nursery dining cellar|building roof chimney window door wall floor stairs ceiling balcony porch gate fence
family maa bhai|relative mother father sister brother uncle aunt cousin nephew niece grandma grandpa baby|parent child son daughter kid twins toddler infant newborn dad mom
school shikshak basta|classroom teacher student pupil lesson homework test chalk board bell desk ruler book recess|stationery pencil pen eraser notebook paper crayon glue scissors marker folder stapler
playground jhoola gend|play slide swing seesaw sandbox ladder trampoline hopscotch tag jump rope ball park|toy doll puppet puzzle marble truck kite blocks balloon train robot top
pets kutta billi|dog puppy bark leash collar kennel bone tail paw fetch poodle bulldog|cat kitten whisker purr meow litter scratch fur claw tabby mouse yarn
farm kisaan gaay|livestock cow goat sheep pig horse donkey mule bull calf lamb pony hen rooster|ranch barn hay tractor fence stable field farmer crop plow pasture straw silo
zoo haathi hiran|safari lion elephant zebra giraffe rhino hippo tiger leopard cheetah buffalo gazelle monkey|wild bear panda gorilla wolf fox kangaroo koala sloth camel deer raccoon otter
birds tota kabootar|flying eagle parrot hawk owl pigeon sparrow crow robin falcon swallow seagull duck goose|feather peacock penguin ostrich turkey chicken swan flamingo wing beak nest egg
insects cheenti titli|bug ant butterfly moth beetle fly mosquito cricket flea dragonfly grasshopper ladybug caterpillar|bee honey hive sting buzz pollen flower queen wax swarm stripe
aquarium machhli paani|fish goldfish shark tuna salmon trout cod eel guppy carp pufferfish sardine|ocean whale dolphin octopus jellyfish squid crab lobster seal turtle shrimp coral seahorse
beach lahar ret|seaside sand shell wave tide surf sunset lighthouse coastline seagull pier pebble|holiday umbrella towel swimsuit bucket shovel sunscreen sunglasses picnic sandals resort hammock
garden maali phool|flower rose tulip daisy lily sunflower orchid poppy violet lotus jasmine petal blossom|plant seed root stem leaf soil grass pot thorn branch bud vine
forest ped patta|tree oak pine maple palm cedar birch willow trunk bark acorn cone twig|woodland squirrel rabbit deer hedgehog mushroom moss fern log bush path stream
weather baadal hawa|rain cloud drizzle shower storm thunder lightning puddle umbrella raincoat rainbow flood drop|wind breeze tornado hurricane gust cyclone kite sail fan whistle flag
winter barf razaai|snow snowman snowball flake sled ski snowboard ice frost blizzard glacier icicle skate|warm coat scarf boots gloves blanket fireplace heater cocoa soup sweater
summer dhoop paseena|hot sun heat sweat shade beach sand vacation shorts sandals pool lemonade watermelon|swimming dive float goggles splash lifeguard towel kick lane shallow splashdown water
space grah taara|sky sun moon star planet comet earth cloud night light rainbow telescope|solar mercury venus mars jupiter saturn uranus neptune orbit asteroid eclipse
travel safar saamaan|trip ticket suitcase passport camera hotel map tourist guide backpack postcard luggage train|airport airplane pilot wing runway flight gate terminal passenger seat landing baggage
traffic sadak gaadi|road car bus truck taxi minibus bicycle scooter motorcycle highway bridge crossing sidewalk sign|driving wheel brake tire horn engine seatbelt driver license gas speed parking
city imaarat bazaar|downtown street office shop bank restaurant museum cinema square tower station fountain hotel|neighborhood house park school library hospital playground market store bakery church cafe
sailing naav jahaaz|boat ship yacht canoe kayak raft ferry sailboat submarine cruise anchor deck|pirate captain treasure island sword parrot skull patch hook chest gold map
jobs kaam mazdoor|worker doctor nurse builder baker plumber teacher farmer chef driver pilot dentist artist|helper firefighter police soldier waiter painter cleaner mechanic tailor guard mailman
hospital dawa bukhaar|medical doctor nurse patient ambulance surgeon medicine bandage injection thermometer clinic pill|sick fever cough sneeze headache cold flu pain injury sore ache
body haath aankh|face eye nose mouth ear chin cheek lip eyebrow tooth tongue forehead smile|limb arm leg hand foot knee elbow finger wrist shoulder thumb ankle
music gaana dhol|instrument piano guitar drum trumpet flute violin harp saxophone cello keyboard tambourine|song singer band concert melody tune dance stage microphone voice lyrics radio
art rang kaagaz|painting paint brush canvas artist easel palette color picture portrait watercolor gallery|drawing sketch pencil crayon paper line shape circle square triangle rectangle
colors laal gulaal|bright red orange yellow green blue purple pink rainbow gold silver white|shade black brown gray violet navy peach cream teal turquoise beige
sports balla maidan|ball soccer football tennis basketball baseball golf cricket volleyball rugby bowling hockey|match player team goal coach referee whistle stadium fan score trophy medal
birthday gubbaara tohfa|party cake candle balloon present gift ribbon card surprise confetti music guest wish|celebrate dance cheer smile laugh sing clap hug fun happy friends
circus bandar jhoola|show clown tent ringmaster juggler acrobat audience ticket costume magic trick spotlight|fair carousel popcorn ride wheel candy prize games booth parade carnival
royalty raani taaj|palace king queen prince princess crown throne castle knight guard jewel gold|fairytale dragon wizard fairy giant witch elf dwarf wand spell magic tower
fire dhuaan aag|burn flame smoke ash spark heat match candle wood coal lighter torch|rescue alarm siren hose ladder helmet truck firefighter water danger escape
money paisa sikka|cash coin bill dollar penny wallet purse change price tip pocket bank|shopping store basket cart bag sale cashier receipt customer gift checkout
time ghadi subah|clock hour minute second hand alarm watch timer noon midnight morning evening|calendar day week month year date weekend holiday monday friday sunday birthday
camping alaav lakdi|outdoors tent campfire trail hike backpack compass lantern thermos flashlight forest lake mountain|picnic basket blanket sandwich apple juice chips snack cheese fruit cookie park
tools hathauda lakdi|workshop hammer nail saw drill screw wrench pliers ruler tape glue toolbox bolt|building brick cement ladder roof wall wood stone shovel paint pipe
water paani nadi|flow river waterfall stream fountain tap hose rain wave creek canal spring|wet lake pond ocean pool bath splash puddle sponge towel shower
reading kitaab akshar|book page cover title author story chapter library shelf bookmark novel picture|writing letter word sentence pen pencil paper ink alphabet poem diary notebook
jewelry sona angoothi|treasure diamond ruby emerald pearl gold silver crystal gem jewel sapphire|wear ring necklace bracelet earring chain crown watch pendant charm bead
transport rail pahiya|railway train track engine station tunnel ticket platform conductor passenger carriage whistle|ride bus tram subway taxi ferry bike scooter coach truck cart
fruitshop phal kela|berry strawberry blueberry raspberry blackberry cranberry gooseberry cherry grape currant raisin|juice orange lime lemon pineapple mango watermelon peach pear apple pomegranate
sound awaaz ghanti|loud thunder horn drum shout whistle bell siren scream explosion roar clap|quiet whisper silence library sleep mouse feather tiptoe hush secret night
smell itr gulaab|fragrant flower rose perfume soap shampoo candle lavender mint vanilla cinnamon coffee|nose sniff scent sneeze breathe nostril aroma odor smoke stink
movement kadam daud|exercise run jump walk swim skip stretch jog hop climb dance kick|action push pull throw catch lift drop roll swing slide spin
shapes gend pahiya|round circle coin wheel ring ball globe button plate orange bubble donut|corner square box triangle rectangle star diamond cube brick frame table
partyware gubbaara mithai|snack pretzel biscuit cracker nachos peanut popcorn candy cake cookie donut wafer|drink soda lemonade water juice punch milkshake cola straw cup bottle
mammals gaay kutta|rodent hamster gerbil mouse vole squirrel beaver chipmunk porcupine marmot chinchilla|herd antelope wildebeest moose reindeer bison ox alpaca llama elk yak
animals billi sher|striped tiger zebra skunk raccoon chipmunk bee wasp badger lemur tabby|spotted cheetah leopard jaguar dalmatian giraffe ladybug hyena deer trout butterfly
backyard ghaas jhoola|lawn sprinkler mower hedge grass patio deck pool fence garden shed|outdoor barbecue swing slide hammock picnic kite tent sandbox pond bench
laundry saabun paani|clean detergent suds bleach rinse washer stain scrub basket hamper soap|dry hanger clothespin line sunshine breeze dryer iron fold steam towel
faces aankh muskaan|expression grin wink frown blush smile laugh smirk pout grimace yawn|features eyebrow eyelid eyelash forehead cheek chin nostril dimple freckle beard
bath baalti paani|bubbles foam fizz shampoo soap suds rubber duck splash bathwater sponge|plumbing faucet tap drain pipe plug sink shower tub toilet leak
lunch roti achaar|sandwich bread mustard cheese ham pickle lettuce mayonnaise turkey tomato tuna|lunchbox apple banana juice cracker yogurt carrot orange biscuit grapes snack
nuts ped phal|shell peanut almond walnut cashew pistachio hazelnut pecan chestnut coconut acorn|seed sunflower sesame pumpkin poppy melon fruit berry corn bean grain
refreshment phal aam|citrus grapefruit lemon lime orange mandarin tangerine zest peel juice sour|melon watermelon honeydew cantaloupe slice rind seed sweet juicy summer picnic
clothes topi kameez|headwear bonnet cap helmet crown turban beret hood visor hat headband|outerwear cardigan blazer jacket coat parka raincoat poncho cloak cape hoodie
baby maa bachpan|nursery crib cradle mobile blanket toy lullaby rocking diaper teddy bottle|toddler pacifier bib stroller nap crawl giggle rattle blocks spoon milk
chores ghar saabun|cleaning broom mop vacuum duster bucket rag sponge brush dustpan trash|housework sweep dust fold cook wash iron tidy scrub polish rinse
takeaway aloo namak|burger bun patty pickle ketchup mustard onion lettuce cheese tomato bacon|takeout fries nuggets pizza taco wrap soda carton straw napkin wrapper
holiday tohfa chhutti|christmas santa reindeer sleigh stocking chimney gift tree carol snowman elf|halloween pumpkin candy costume ghost trick treat witch spider bat skeleton
pool paani gend|swim kick dive splash float goggles lane lifeguard chlorine swimsuit towel|billiards cue chalk pocket stripe ball table triangle stick break rack
`

const medium = `
aviation vimaan hawa|cockpit altitude throttle joystick compass radar headset control pilot navigator lever gauge|aircraft fuselage propeller rudder turbine glider helicopter jet wingtip hangar parachute drone
navigation naksha disha|map atlas latitude longitude scale continent country border legend compass route territory|direction north south east west bearing landmark arrow destination detour waypoint horizon
coast kinaara lahar|harbor dock marina wharf pier port vessel buoy anchor ferry cargo sailor|shore cliff dune inlet bay peninsula gulf cove cape reef tide lagoon
geology patthar pahaad|mineral quartz granite marble slate limestone sandstone basalt chalk flint coal shale|earthquake fault tremor crust mantle seismic epicenter rupture crack landslide rubble
volcano aag pahaad|eruption lava magma ash crater smoke steam blast plume explosion vent|mountain summit slope ridge peak valley cliff boulder climb altitude range canyon
rainforest baagh ped|jungle vine canopy bamboo tropical humid waterfall orchid swamp fern monsoon|wildlife jaguar toucan gorilla python panther sloth macaw tapir anaconda leopard
desert ret oont|arid cactus dune camel oasis sand drought thirst mirage heat dust nomad|survival shelter compass flask ration shade rescue water signal blanket knife
wetlands taalaab mendhak|marsh reed swamp moss mud cattail bog pond duck heron lily|amphibian frog toad newt salamander tadpole slime webbed croak spawn leap
predator baagh sher|hunt prey chase stalk trap ambush scent track claw fang camouflage|carnivore lion wolf tiger hyena leopard crocodile eagle shark fox snake
fishing machhli machhuaara|tackle hook bait line rod net reel worm lure float knot|catch trout salmon tuna bass cod shrimp crab lobster squid oyster
harvest fasal gehoon|grain wheat barley rice oats corn millet rye flour cereal bread|agriculture tractor orchard farmer crop haystack field plow seed soil barn
baking cheeni makkhan|ingredients flour yeast sugar butter egg vanilla salt cocoa milk dough|oven knead whisk mix bake rise crust loaf temperature timer tray
cuisine mirch roti|italian spaghetti pizza pesto ravioli lasagna risotto parmesan mozzarella basil tomato pasta|indian biryani naan curry dosa masala tandoor lentil turmeric mango yogurt
restaurant thaali grahak|service waiter chef menu order reservation table customer tip bill apron kitchen|course starter appetizer salad soup entree dessert platter side dish buffet
coffee doodh cheeni|espresso latte mocha cappuccino shot machine cafe barista foam cream cup|roast bean grind aroma steam filter kettle caffeine blend breakfast mug
market dukaan taraazu|grocer aisle cart checkout produce scale discount shelf basket grocery vendor receipt|trade price buyer seller goods bargain stall exchange profit supply demand
finance paisa karz|bank deposit loan savings interest teller account mortgage credit debit vault balance|investment stock dividend bond fund risk broker share capital portfolio return
business kaam daam|company office manager employee client meeting salary contract partner director staff interview|sales product brand customer campaign advertising market pitch target revenue commission
construction imaarat mazdoor|site crane brick concrete scaffold cement steel beam ladder blueprint foundation|equipment bulldozer excavator truck helmet shovel drill mixer hammer wheelbarrow saw
mechanic gaadi pahiya|engine piston cylinder motor spark fuel oil valve exhaust radiator battery|garage tire jack wrench brake axle hood bumper grease repair clutch
cycling pahiya sadak|bicycle pedal chain saddle spoke handlebar brake gear bell wheel frame basket|racing helmet sprint track jersey finish rider downhill speed trail lap
railroad rail safar|locomotive steam engine coal carriage conductor caboose whistle diesel freight wagon|station passenger platform ticket timetable luggage train track commuter tunnel junction
lodging kamra safar|hotel lobby reception suite elevator guest key towel minibar checkout concierge|vacation resort tourist pool beach luggage cabin passport booking guide souvenir
medicine dawa sui|pharmacy prescription tablet capsule dosage drug remedy vitamin syrup treatment vaccine|surgery surgeon scalpel anesthesia stitches operation incision mask glove patient hospital
anatomy haddi khoon|skeleton spine rib skull pelvis joint jaw collarbone bone kneecap vertebra|organ heart lung liver kidney stomach brain intestine muscle skin artery
dentist daant dawa|teeth molar enamel gum root cavity bite jaw smile crown braces|hygiene floss brush paste rinse mouthwash mint cleaning plaque polish mouth
nutrition doodh phal|diet calorie protein fiber fat vitamin sugar mineral iron calcium energy|healthy salad exercise fruit vegetable grain water fitness yogurt nut spinach
fashion saari kameez|designer runway model fabric collection trend boutique style label pattern outfit|tailor needle thread stitch seam sleeve collar hem zipper button scissors
textiles kapaas saari|fabric silk cotton wool denim velvet satin nylon linen leather fleece|weaving loom yarn thread needle cloth pattern carpet scarf blanket basket
salon baal aaina|hair curl braid wig fringe ponytail shampoo comb dryer scissors trim|beauty lipstick blush makeup mascara eyeliner nail polish mirror powder perfume
photography tasveer nazar|camera shutter aperture tripod focus lens zoom flash exposure film sensor|image portrait landscape selfie snapshot frame album print negative pixel gallery
cinema parda naatak|movie director producer actor actress script sequel scene plot trailer premiere|theater screen popcorn ticket audience seat projector curtain spotlight stage applause
drama kirdaar naatak|stage curtain costume rehearsal dialogue actor actress prop script spotlight audience|performance ballet opera musical comedy concert dance recital play applause encore
orchestra sangeet saaz|strings violin viola cello harp bass bow fiddle quartet musician concert|symphony conductor baton trumpet flute clarinet oboe trombone percussion melody composer
recording awaaz gaana|studio microphone headphones speaker producer mixer track audio sound booth volume|album song artist cover release single vinyl record band hit lyrics
publishing kitaab kaagaz|publisher manuscript editor illustrator author title chapter cover draft novel print|news newspaper headline reporter column magazine article press journalist interview edition
communication chitthi awaaz|telephone call dial number ring voicemail receiver signal mobile message contact|mail envelope stamp address postcard package mailbox letter delivery parcel courier
computing hisaab kaam|hardware laptop keyboard mouse monitor printer screen cable memory processor chip|software program browser app window file folder update code desktop system
internet khabar jasoos|online website search email link download upload video stream network browser|social profile friend post comment like share reply photo follower message
robotics kaam bijli|robot sensor motor arm battery circuit camera machine factory control wire|automation assembly conveyor production warehouse drone remote operator tool gear switch
electricity bijli batti|circuit current voltage wire battery resistance conductor switch fuse charge outlet|power generator transformer cable turbine grid energy socket lightning plug motor
laboratory dawa shikshak|experiment sample test tube chemical reaction solution beaker flask scientist microscope|research data result hypothesis evidence study observation discovery method theory analysis
physics grah dharti|force gravity motion mass weight friction momentum speed energy pressure|light prism reflection lens mirror ray spectrum laser wave shadow beam
astronomy chaand grah|universe galaxy nebula star constellation comet asteroid meteor planet eclipse telescope|rocket astronaut shuttle launch orbit capsule satellite space station mission countdown
archaeology mitti haddi|excavation shovel dig site soil ruin artifact pottery remains fossil skeleton|ancient temple pyramid mummy tomb statue monument inscription tablet scroll civilization
history raja sena|empire emperor conquest kingdom colony ruler throne dynasty crown territory palace|battle soldier sword shield spear army cavalry cannon armor fortress victory
government neta desh|election vote ballot candidate campaign debate party poll president mayor winner|politics minister parliament senate law policy council leader nation citizen democracy
justice adaalat vakil|court judge jury lawyer witness verdict trial evidence testimony case appeal|crime police arrest suspect prison sentence detective victim theft robbery punishment
mystery jasoos raaz|detective fingerprint clue suspect alibi magnifier witness case investigation evidence disguise|secret code password hidden whisper message diary vault agent tunnel spy
emergency madad khatra|disaster earthquake flood hurricane wildfire tornado storm landslide tsunami avalanche drought|response rescue ambulance paramedic siren police alarm shelter evacuation aid radio
athletics daud maidan|track sprint relay marathon hurdle athlete runner lap baton finish race|olympics medal torch podium stadium record flag ceremony gold champion team
baseball balla gend|diamond pitch catcher inning batter dugout glove mound runner base plate|ballpark stadium crowd scoreboard jersey cap bat umpire popcorn bleacher ticket
football gend jeet|soccer goal keeper penalty kick referee striker defender corner tackle pitch|league club team coach season match player stadium trophy champion score
tennis gend maidan|racket serve volley court smash net doubles singles return backhand ace|tournament player seed round semifinal final trophy champion defeat match victory
chess raani raja|checkmate king queen knight pawn rook bishop castle board move capture|strategy attack defense opponent sacrifice opening plan tactic trap position advantage
adventure safar pahaad|hiking trail backpack summit boots map compass forest ridge climb cabin|expedition explorer journey discovery guide supplies camp wilderness mountain equipment route
festival mela roshni|parade float marching drum flag costume crowd band street confetti|celebration fireworks lantern music feast dancing decoration holiday gift gathering lights
wedding shaadi mehndi|marriage bride groom vow ring ceremony couple veil bouquet aisle kiss|reception guest invitation cake banquet toast dance speech gift photographer hall
mythology kahaani jaadu|legend hero monster giant dragon quest sword kingdom magic warrior tale|greek zeus athena apollo hercules olympus medusa poseidon odyssey trojan titan
magic jaadu naqaab|illusion magician trick rabbit hat card disappear audience mirror escape wand|fantasy wizard witch potion spell broom fairy dragon curse crystal unicorn
oceanography samundar lehar|marine coral plankton whale dolphin reef squid octopus jellyfish seaweed seal|diving oxygen tank flipper mask submarine depth pressure snorkel bubble wreck
architecture imaarat chhat|structure arch pillar column dome tower beam foundation bridge staircase balcony|design architect plan model blueprint shape drawing scale layout pattern style
wilderness bhaalu ped|campfire flame smoke ember log marshmallow tent spark heat story song|tracking footprint paw trail mud animal print scent path hunter ranger
pottery mitti katori|clay wheel kiln glaze mold vase bowl pot tile plate ceramic|craft artist hands workshop paint brush design sculpture studio decoration shape
paranormal bhoot andhera|ghost spirit haunting shadow mansion graveyard phantom whisper midnight fog fear|horror vampire zombie werewolf monster scream coffin skeleton blood nightmare witch
sewing sui saari|stitch embroidery thread needle thimble seam patch button quilt hem fabric|knitting yarn wool scarf sweater loop pattern crochet blanket mitten hook
birdwatching tota pankh|waterfowl pelican heron crane duck goose swan gull puffin flamingo kingfisher|songbird robin canary finch sparrow thrush warbler lark nightingale wren blackbird
reptiles saanp paani|serpent cobra viper boa python rattlesnake venom fang coil hiss scales|lizard iguana gecko chameleon dragon tongue camouflage tail scales desert bask
shellfish kekda samundar|seafood oyster scallop mussel clam prawn shrimp lobster crab squid octopus|shell pearl conch snail turtle armor beach sand spiral tide calcium
astronaut chaand upgrah|spacecraft airlock capsule module booster cockpit hull rocket shuttle probe satellite|mission countdown launch landing orbit gravity helmet oxygen weightless moonwalk crew
meteor bijli taara|impact crater explosion debris collision asteroid extinction shock dust fragment rock|sky comet fireball trail flash streak star telescope night shower orbit
woodworking lakdi hathauda|carpentry chisel mallet saw sandpaper varnish plank clamp nail bench lathe|lumber plywood timber oak pine log beam grain board bark sawdust
farming khet gaay|dairy milk cream cheese yogurt butter cattle calf cow pasture barn|poultry chicken turkey rooster goose hen duck chick egg feather coop
equestrian ghoda maidan|riding saddle rein stirrup bridle helmet jockey boot gallop trot harness|horse mane hoof pony stallion mare foal hay stable tail horseshoe
mountaineering pahaad rassi|climbing rope harness ledge grip cliff anchor helmet peak ascent summit|alpine glacier snow avalanche ridge cabin slope valley pine altitude ski
skating barf maidan|hockey puck stick goalie rink helmet team penalty goal ice net|skateboard ramp wheel trick balance jump grind board deck park flip
swimming paani haath|stroke freestyle breaststroke butterfly backstroke crawl arm kick rhythm breath race|pool chlorine lane towel depth dive swimmer float goggles water lifeguard
boxing akhaada haath|fight punch jab hook knockout referee round opponent corner ring bell|training glove bag gym fitness rope weight coach sweat speed strength
gymnastics kadam uchhaal|acrobat somersault flip tumble handstand cartwheel split twist leap balance landing|apparatus beam vault bar mat trampoline hoop ribbon rope springboard rings
campus kitaab shikshak|college roommate dorm cafeteria library semester tuition lecture professor student freshman|graduation diploma gown cap ceremony degree certificate stage applause speech graduate
campfire aag lakdi|firewood timber bark twig log branch axe kindling flame smoke charcoal|roasting marshmallow skewer sausage chestnut potato heat ember grill corn foil
underwater paani machhli|reef anemone clownfish coral sponge seaweed shrimp eel ray starfish urchin|submarine periscope torpedo sonar hatch depth pressure vessel navy crew oxygen
photograph tasveer chehra|portrait pose model photographer smile studio backdrop lighting headshot subject camera|editing crop filter contrast brightness exposure tint shadow highlight blur focus
tailoring sui kameez|garment cuff lapel pleat lining pocket sleeve collar button zipper seam|fitting waist measurement size length width shoulder mirror tape alteration suit
amusement mela gubbaara|carnival carousel booth ticket cotton candy balloon prize clown popcorn parade|thrill coaster ride scream drop tunnel loop twist height speed excitement
`

const hard = `
diplomacy desh sammaan|treaty truce agreement accord pact settlement compromise negotiation alliance ceasefire peace|embassy ambassador diplomat consulate delegation envoy visa immunity summit foreign protocol
conflict jung bagaavat|rebellion revolt uprising mutiny protest riot unrest resistance revolution dissent strike|warfare siege invasion ambush infantry artillery blockade occupation retreat surrender casualties
espionage jasoos saazish|undercover alias mole informant disguise surveillance operative mission infiltration identity cover|intelligence cipher intercept dossier source confidential classified leak wiretap decryption briefing
legislation desh neta|statute bill amendment clause provision regulation rule decree code ordinance ban|legislature assembly representative senator committee speaker congress debate session lobby majority
verdict faisla sazaa|prosecution charge accusation defendant prosecutor conviction indictment proof litigation hearing guilt|defense attorney innocence objection argument acquittal plea counsel testimony appeal alibi
freedom azaadi qaid|liberty independence autonomy rights equality choice release expression speech movement democracy|escape prisoner tunnel breakout fence custody refuge exile runaway fugitive chains
ethics imaan bharosa|morality conscience virtue integrity honesty duty principle values fairness loyalty responsibility|dilemma choice consequence compromise temptation conflict guilt decision judgment sacrifice risk
belief bharosa pooja|religion faith worship ritual prayer altar shrine scripture pilgrimage sacred devotion|spiritual soul meditation enlightenment destiny karma afterlife divine blessing salvation spirit
emotion dil muskaan|joy delight happiness pleasure excitement relief gratitude pride amusement surprise affection|sorrow grief sadness regret shame despair loneliness anguish loss mourning tear
anxiety darr dabaav|fear dread terror panic alarm horror phobia fright danger nightmare shock|worry stress doubt concern tension uncertainty pressure unease nervousness anticipation insomnia
desire umeed pyaar|ambition dream aspiration drive goal passion success hunger motivation aim pursuit|longing wish yearning hope nostalgia memory craving romance distance absence affection
friendship dost rishta|trust confidence loyalty support reliance promise bond secret respect understanding truth|companion partner ally buddy colleague neighbor peer teammate classmate stranger acquaintance
betrayal dhokha jhoot|deception lie fraud hoax scam disguise trick illusion bluff forgery cheat|treason traitor loyalty spy plot conspiracy defection sabotage enemy exile rebellion
memory yaad bachpan|recall recognition reminder detail face name recollection childhood experience scent tune|souvenir relic keepsake photograph heirloom memento diary journey postcard magnet token
psychology soch neend|mind thought imagination perception cognition attention intelligence instinct awareness focus reason|therapy counselor trauma behavior session healing diagnosis treatment coping recovery patient
sleep neend sapna|dream nightmare fantasy vision wish imagination ambition illusion memory subconscious hope|rest fatigue nap slumber pillow mattress snooze drowsiness hammock bedtime relaxation
logic soch jawaab|reasoning premise conclusion inference deduction assumption proposition validity contradiction proof argument|puzzle riddle solution answer pattern sequence challenge mystery paradox clue maze
philosophy soch imaan|existence reality being universe creation consciousness life meaning purpose essence nature|wisdom knowledge insight experience truth understanding reflection advice judgment learning patience
language zubaan shabd|grammar noun verb adjective pronoun tense subject object sentence comma punctuation|translation dialect vocabulary accent interpreter meaning dictionary bilingual phrase synonym idiom
literature kitaab kahaani|fiction character plot setting narrator climax conflict chapter genre novel theme|poetry rhyme verse stanza rhythm metaphor imagery sonnet poet lyric syllable
storytelling kahaani kirdaar|narrative opening ending protagonist villain perspective twist flashback suspense sequel dialogue|folklore myth legend fable tradition moral tale superstition custom proverb storyteller
journalism khabar kaagaz|reporting correspondent source investigation coverage scoop broadcast editor interview press headline|publication circulation column editorial byline issue print subscriber article deadline review
broadcast awaaz khabar|television channel remote episode series anchor commercial viewer cable screen news|radio frequency antenna signal station transmission receiver static wavelength podcast host
advertising daam dukaan|marketing audience promotion slogan logo campaign customer brand billboard poster sales|persuasion influence appeal endorsement reputation message desire emotion promise attention
commerce bazaar paisa|retail merchant inventory wholesale customer purchase receipt stock outlet supplier discount|export import tariff customs shipping cargo trade overseas goods port container
economics paisa daam|inflation cost price demand shortage currency wages spending interest supply value|recession unemployment decline crisis downturn recovery growth economy investment market debt
accounting hisaab paisa|ledger balance asset liability income expense revenue profit audit entry invoice|tax deduction exemption refund return salary rate assessment payment budget filing
insurance khatra paisa|coverage policy premium claim benefit protection accident damage health liability loss|risk exposure uncertainty hazard probability gamble chance odds danger safety
ownership ghar zameen|property land deed title estate mortgage rent tenant landlord lease apartment|possession belonging wealth asset control claim inheritance right custody share collection
auction daam hathauda|bidding bidder offer price reserve paddle lot buyer competition sale hammer|collectible antique painting sculpture coin stamp watch vintage rarity memorabilia treasure
enterprise kaam paisa|startup founder investor venture funding innovation prototype launch pitch capital entrepreneur|management executive strategy planning leadership resources operations team project deadline organization
employment kaam mehnat|hiring vacancy application candidate resume interview reference qualification recruitment position offer|workplace colleague boss shift overtime union wage pension promotion career resignation
education shikshak kitaab|university campus degree professor lecture tuition faculty dormitory graduate scholarship college|exam grade revision quiz question answer score result certificate qualification assessment
mathematics hisaab ank|algebra variable equation factor fraction exponent formula ratio sum product solution|geometry angle radius diameter polygon perimeter area volume tangent parallel vertex
statistics ank hisaab|distribution mean median mode average range sample deviation variance percentile spread|probability outcome event random sample chance estimate prediction odds pattern model
measurement taraazu ghadi|length meter inch yard mile ruler scale distance width height depth|weight ounce pound gram ton kilogram load mass balance density gravity
chemistry dawa paani|element hydrogen oxygen carbon nitrogen helium sodium potassium sulfur copper chlorine|reaction acid base mixture compound catalyst solvent gas precipitate molecule solution
atom bijli grah|particle electron proton neutron nucleus charge mass orbit energy ion radiation|nuclear fusion fission reactor uranium power waste fuel bomb isotope decay
biology paudha haddi|cell membrane nucleus tissue protein enzyme organism bacteria division growth microscope|genetics gene chromosome trait mutation inheritance evolution clone ancestor selection code
ecology ped paani|ecosystem species habitat population predator prey balance biodiversity adaptation food chain|conservation wildlife protection reserve restoration pollution habitat forest recycling extinction nature
climate dhoop baarish|warming greenhouse emission carbon temperature drought flood methane atmosphere heat glacier|forecast humidity rain pressure wind sunshine precipitation storm weather season prediction
energy bijli hawa|renewable solar wind turbine hydroelectric sunlight biomass electricity generator panel dam|fuel petrol diesel coal oil gasoline engine tank pipeline combustion refinery
optics nazar chashma|vision retina pupil cornea glasses sight focus eye blind color lens|refraction prism mirror rainbow beam light angle medium reflection telescope magnification
acoustics awaaz sangeet|vibration pitch tone resonance frequency echo wave volume noise amplitude string|hearing ear drum sound whisper silence music headphone microphone speaker voice
mechanics dabaav pahiya|motion acceleration velocity inertia friction speed momentum displacement rotation force torque|machine pulley lever gear spring axle incline screw wedge wheel piston
magnetism bijli disha|magnet iron pole field compass attraction repulsion metal coil steel needle|attraction charm appeal chemistry gravity pull desire interest beauty spark bond
engineering pul imaarat|structural load stress tension compression beam column arch frame support foundation|prototype model design test blueprint material simulation experiment failure invention patent
industry mazdoor kaam|manufacturing factory assembly production machinery labor output process product workshop plant|mining ore shaft coal tunnel drill quarry pit mineral excavation copper
agriculture kisaan khet|cultivation seedling harvest irrigation fertilizer pesticide soil plantation livestock crop orchard|farming barn tractor drought grain pasture fence plow farmer stable cattle
maritime samundar jahaaz|naval admiral fleet navy destroyer carrier submarine battleship command sailor anchor|voyage expedition cruise crossing passage journey destination compass crew vessel ocean
aeronautics vimaan aasmaan|flight departure arrival boarding turbulence airspeed altitude descent takeoff landing delay|aerospace satellite shuttle engineer rocket launch orbit astronaut propulsion gravity space
geography naksha desh|landform plateau valley peninsula island canyon basin ridge plain delta desert|territory region province state nation capital district continent kingdom colony frontier
hydrology nadi paani|river tributary current channel bank source stream floodplain estuary waterfall mouth|reservoir dam irrigation supply lake drought storage water pipeline canal basin
glacier barf pahaad|polar arctic antarctic iceberg tundra penguin walrus seal frost ice snow|erosion valley rock sediment landscape retreat melt ridge slope movement ice
meteorology baadal bijli|storm hail downpour cyclone thunderstorm hurricane lightning typhoon tornado blizzard gale|atmosphere cloud mist fog oxygen vapor air altitude pressure ozone wind
cartography naksha disha|coordinate axis grid latitude longitude position point location line intersection origin|atlas globe continent map scale legend projection border equator hemisphere ocean
exploration jahaaz safar|discovery expedition voyage frontier journey research breakthrough invention search finding treasure|pioneer settler explorer inventor colonist founder trailblazer leader scientist innovator astronaut
renaissance kalaakaar tasveer|masterpiece fresco sculpture portrait marble canvas painting museum genius artist gallery|italy florence venice rome milan tuscany pisa naples vatican sicily colosseum
antiquity mahal raja|roman caesar gladiator senate empire legion aqueduct arena republic emperor chariot|egypt pharaoh pyramid sphinx desert nile mummy tomb hieroglyph temple papyrus
medieval kila talwaar|castle moat drawbridge dungeon turret tower rampart fortress courtyard keep gate|knight lance armor sword shield horse helmet battle oath joust dragon
monarchy raja taaj|sovereign monarch ruler reign throne kingdom royal crown power dynasty authority|succession heir prince princess lineage inheritance family generation descendant blood ancestry
heritage parivaar yaad|tradition custom festival ritual ceremony culture folklore history celebration language religion|legacy inheritance heirloom monument memory reputation estate descendant influence achievement ancestor
theology pooja bharosa|temple priest prayer incense offering statue bell shrine pillar worship sanctuary|heaven angel paradise cloud soul eternity divine gate sky afterlife peace
performance naatak taali|theatre cast audience act scene director monologue curtain script rehearsal stage|applause cheer crowd praise recognition approval ovation encore clapping support success
rhythm sur dhol|tempo beat speed pulse timing pace dance melody drum music pattern|percussion cymbal tambourine gong snare shaker xylophone triangle rattle marimba stick
composition saaz sangeet|musical harmony chord scale key note symphony score arrangement melody composer|writing essay paragraph structure style introduction outline revision draft conclusion title
perspective tasveer nazar|viewpoint attitude opinion outlook angle belief stance bias interpretation position approach|depth distance foreground background horizon illusion shadow vanishing scale dimension perception
contrast roshni andhera|difference comparison gap distinction variation change diversity exception opposite degree disparity|photograph brightness shadow exposure highlight detail focus filter black white image
light roshni batti|illumination glow lantern lamp candle torch bulb spotlight daylight beam spark|weightless feather bubble balloon helium cloud floating air space orbit drift
shadow andhera dhoop|darkness shade silhouette eclipse sunset night ghost outline mystery fear gloom|follow track chase pursue trail spy imitate copy observe watch stalk
reflection aaina soch|mirror glass image surface water silver lake shine light reverse duplicate|thought meditation contemplation memory consideration idea analysis pause insight mind silence
balance taraazu hisaab|stability equilibrium harmony posture control center gravity steady support coordination weight|account deposit withdrawal credit debit savings statement bank transfer payment debt
pressure dabaav hawa|stress anxiety strain deadline burden demand tension workload competition expectation panic|compression pump gauge air tire gas steam valve cylinder force depth
current dhaara bijli|electric charge wire conductor circuit battery shock power switch socket fuse|flow ocean stream river tide wave water channel drift wind movement
charge paisa bijli|payment cost fee bill price expense tax fare rate invoice purchase|attack assault battle cavalry rush forward command soldier advance enemy retreat
network khabar dost|connection link contact relationship bridge bond association partnership access route chain|digital server router device cable data protocol signal wireless node internet
security taala pehra|protection guard shield helmet alarm barrier lock camera fence insurance safety|access password key badge identity permission gate clearance entry fingerprint code
storage sandook almaari|container box jar bottle barrel crate basket bin tank trunk bag|data memory disk file drive backup cloud database archive folder server
platform rail naara|transit station train track subway bus stop passenger ticket terminal commute|speech podium stage speaker debate crowd microphone politics campaign audience address
strike hamla mazdoor|impact blow punch collision hit force crash shock contact damage fall|labor union protest demand worker wage factory dispute contract negotiation rights
draft kaagaz hawa|writing sketch outline manuscript revision plan copy edit version proposal document|breeze wind window chill air curtain cold door stream ventilation gust
court adaalat gend|legal judge jury attorney sentence prosecution trial appeal verdict law witness|sport tennis basketball badminton squash volleyball player referee boundary net match
capital paisa desh|metropolis london paris tokyo berlin madrid cairo seoul ottawa beijing bangkok|funding money wealth investment asset finance loan budget equity fund cash
pitch gend sur|baseball pitcher catcher batter mound throw strike curve glove inning diamond|sound frequency tone voice note high low tune rhythm volume hearing
culture kalaakaar parivaar|society tradition language art religion values identity food custom music dance|microbiology bacteria sample growth yeast mold laboratory colony fungus dish organism
scale taraazu machhli|measurement ratio weight balance unit ruler size map distance range degree|reptile snake lizard crocodile alligator iguana turtle chameleon gecko python dragon
field khet maidan|meadow grass flower pasture hay cattle fence farm wildflower hill butterfly|discipline subject study research science history medicine law profession specialty area
spring paani phool|season blossom rain garden growth flower bird nest green warmth bloom|bounce coil jump mattress trampoline tension elastic leap shock metal bed
wave lehar haath|ocean surf beach tide swell sea coast wind current foam sand|signal greeting hand flag radio frequency light sound motion gesture transmission
root mitti ped|botany plant soil tree seed leaf stem growth underground branch water|origin cause source beginning ancestry history foundation reason start family language
wing pankh vimaan|bird feather flight eagle nest beak air sky owl hawk parrot|airplane pilot airport aircraft jet passenger engine runway cabin landing tail
channel nadi khabar|media news television radio broadcast station show program video host network|waterway canal river passage strait flow stream boat shipping coast sea
bond rishta paisa|relationship friendship love trust family loyalty marriage connection affection unity commitment|finance investment debt interest market maturity yield savings security loan government
botany paudha phool|flowering pollen nectar stamen stigma petal blossom bud bloom seed pollination|growth germination seedling sprout photosynthesis sunlight nutrient moisture compost fertilizer root
zoology hiran bhaalu|adaptation camouflage migration hibernation instinct habitat evolution survival mutation species|classification mammal reptile amphibian invertebrate vertebrate insect crustacean primate carnivore herbivore
medicine dawa khoon|diagnosis symptom examination scan biopsy infection disease allergy illness prognosis test|immunity antibody vaccine virus bacteria resistance recovery infection immune prevention outbreak
epidemic bukhaar khaansi|outbreak contagion fever pandemic quarantine isolation infection spread virus carrier patient|prevention hygiene mask distance vaccination soap screening precaution treatment safety
jurisdiction adaalat desh|authority mandate power enforcement control permission command approval agency official order|boundary district province region territory border county limit frontier division zone
democracy neta azaadi|representation delegate constituent voter district parliament congress representative senator majority minority|ballot election candidate polling campaign absentee recount referendum turnout voter vote
oceanic samundar lahar|depth abyss trench seabed sediment floor pressure darkness submarine diver exploration|tide moon gravity coast current bay harbor beach wave surf shore
cartoon tasveer kahaani|animation frame character drawing motion animator sketch voice scene studio film|comic panel bubble strip hero villain humor joke caricature satire illustration
typography akshar kaagaz|font serif italic bold underline typeface size letter script symbol alphabet|layout margin heading spacing alignment paragraph column line page headline caption
ceremony shaadi sammaan|award trophy honor recognition prize medal winner nomination acceptance speech presenter|ritual procession tradition vow blessing offering costume music entrance celebration gathering
harmony sangeet sur|choir chorus singer voice soprano tenor bass alto conductor hymn rehearsal|peace unity accord agreement cooperation calm balance friendship compromise order silence
currency paisa sikka|money dollar euro yen pound peso rupee franc dinar yuan cent|exchange conversion rate foreign value trade market bank cash travel transfer
chemicals dawa namak|compound oxide chloride acid salt alcohol ammonia methane carbon dioxide sugar|hazard toxic poison burn spill warning label exposure gloves fumes safety
wayfinding safar naksha|route passage path itinerary trail shortcut direction crossing corridor track detour|compass needle magnetic north orientation bearing pole direction dial point heading
signal batti seeti|warning siren alarm flare beacon horn whistle flash alert caution sign|communication antenna receiver transmitter satellite radio frequency broadcast message code sound
resonance awaaz sur|echo canyon cave reflection repetition delay mountain tunnel sound hall voice|frequency vibration oscillation amplitude wavelength tone wave pitch rhythm cycle tuning
lightning bijli baadal|storm thunder flash rain bolt strike cloud sky electricity spark tree|speed instant fast quick rapid sprint swift dash race acceleration velocity
craft kalaakaar haath|handmade origami weaving carving embroidery pottery knitting beadwork sculpture painting collage|skill talent practice technique mastery precision training patience ability expertise workmanship
writing kalam syaahi|calligraphy quill stroke brush ink scroll nib pen lettering signature script|document contract certificate permit deed license will record form report statement
lunar chaand raat|moonlight crescent eclipse phase crater tide orbit night shadow silver glow|calendar month cycle date festival year season week day period event
forecasting khabar hisaab|prediction estimate probability trend model projection outlook expectation guess assumption future|weather sunshine drizzle humidity fog cloud rainfall temperature mist storm wind
conservation ped nadi|recycling plastic paper waste bin bottle glass material metal compost reuse|wildlife sanctuary reserve habitat endangered species ranger extinction forest animal protection
fictional kahaani kirdaar|protagonist hero heroine narrator detective champion adventurer character lead survivor chosen|antagonist villain enemy rival monster nemesis criminal opponent mastermind traitor threat
`

function parse(rows:string){
  return rows.trim().split('\n').map(row=>{
    const [heading,...parts]=row.split('|');
    const [meaning,...hi]=heading.split(' ');
    const readings=parts.map(part=>{
      const [clue,...words]=part.split(' ');
      return {clue,words};
    });
    return {meaning,topic:meaning,hi,duet:[] as string[],en:[...new Set(readings.flatMap(part=>part.words))],readings};
  });
}

export const englishDecks={easy:parse(easy),casual:parse(medium),sharp:parse(hard)};

// Cross-theme readings for older cards and common double meanings.
// These associations inform both captains and guessers without adding cards.
export const crossReadings=`
batting wicket bat ball pitch umpire boundary
lesson class homework lecture teacher
launch spacecraft rocket satellite countdown
honor memorial salute award medal
city skyline tower street traffic
drama thriller cliffhanger drumroll theater
magazine subscription issue cover article
solemn seriousness funeral silence
pavement tar road sidewalk street
wall plaster paint brick cement
measurement litre meter gram ruler
school class teacher graduation reunion homework
metal chrome silver steel copper iron
deadline curfew midnight clock countdown
orbit spacecraft satellite planet astronaut
recording cassette tape microphone vinyl
banquet dinner reunion ceremony feast
verse poetry rhythm lyrics song
tribute memorial salute honor ceremony
diagram chart graph scale axis
driving steering tyre licence wheel brake
horizon skyline dawn sunset tower
suspense thriller cliffhanger drumroll mystery
renewal subscription licence membership
brewery beer barrel bottle yeast
generosity charity donation gift support
gravity seriousness weight planet
retail salesman shop customer counter
manufacturing industry factory product
hive honeycomb queen bee wax
cast plaster fracture actor shadow
angler fishing hook bait river
volume litre gallon bottle sound
relaxation rest holiday sleep
competition sport boxing trophy race
teeth dentistry smile braces
poker cards chip bluff
nutrition diet vegetable protein
fraction decimal number division
communication telephone letter radio
season winter spring autumn summer
rebound boomerang ball bounce
robbery bank vault mask thief escape
river bank stream shore current
finance bank loan savings money
`.trim().split('\n').map(row=>row.split(' '));
