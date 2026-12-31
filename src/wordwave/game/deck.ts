export const themes = `
Ocean whale shark coral wave pearl shell dolphin reef
Orbit moon planet satellite rocket earth sun star
Pirate ship treasure parrot hook map chest island sword
Music guitar piano drum violin stage concert singer song
Rain cloud umbrella storm puddle drop rainbow boot
Jungle monkey tiger vine snake leaf river leopard
Garden flower shovel seed soil fence tomato bee
Breakfast toast egg cereal milk bacon juice waffle
Winter snow ice scarf glove coat sled ski
Summer beach sun pool lemon hat sandal shorts
Flight wing eagle plane balloon kite airport feather
Castle king queen crown knight tower dragon gate
Magic wizard wand rabbit hat trick spell broom
Ghost haunted shadow sheet spirit grave candle night
Office desk chair computer pen paper phone printer
Forest tree wolf bear mushroom deer owl pine
Circus tent clown lion ring rope elephant cannon
Camping tent fire marshmallow lake mountain cabin backpack
Kitchen knife oven spoon fork pan stove plate
Bakery bread cake sugar butter cookie flour pie
Film actor camera ticket screen popcorn director theater
Soccer goal ball team net field whistle coach
Airport plane passport ticket pilot gate suitcase luggage
Doctor nurse hospital needle medicine heart patient mask
School teacher book pencil desk bell class bus
Train track station ticket engine bridge tunnel whistle
Animal cat dog horse lion zebra giraffe sheep
Farm cow barn pig sheep corn tractor chicken
Night moon star bat owl bed dream dark
Market fruit bread apple bag cart shop money
Desert sand camel cactus sun snake dune pyramid
Sailing boat wind anchor sail wave port compass
Library book shelf page novel story reader desk
Wedding ring dress cake bride flower kiss party
Royal palace gold king queen crown prince jewel
Bird eagle duck feather nest wing egg penguin
Sky cloud rainbow sun bird star plane blue
Coffee cup bean milk sugar mug cream cafe
Party dance cake balloon music gift candle confetti
Speed race car rocket cheetah train jet light
Beach sand shell crab wave towel palm surf
Fishing hook net boat worm river rod lake
Traffic road car light horn sign truck bridge
Fire smoke wood flame heat dragon match candle
Robot metal battery wire code computer arm chip
Heroes mask cape power shield spider hammer suit
Painting brush color canvas wall art picture frame
Band drum guitar bass singer stage song concert
Fruit grape melon orange apple lemon cherry banana
Candy chocolate mint sugar sweet gum bar caramel
Frozen ice snow penguin polar seal glacier skate
Light lamp candle sun star mirror bulb torch
Green grass leaf frog lime turtle tree pea
Red rose cherry heart apple blood brick tomato
Yellow sun banana gold lemon cheese duck honey
Round wheel ball coin moon orange ring plate
Sharp sword knife tooth needle shark blade thorn
Warm blanket fire sweater tea coat soup sun
Cold snow ice winter wind fridge mountain frost
Fast race rabbit flash jet wind horse train
Sweet cake honey sugar cookie cherry candy peach
Water ocean ice river glass rain pool lake
Sleep bed pillow blanket dream moon clock night
Bank money card vault coin gold dollar cash
Clock hand time watch hour bell tower alarm
Phone call ring screen camera number text message
Computer mouse screen keyboard chip code laptop cable
Travel map bag plane train passport hotel road
Hotel bed key room bell guest pool door
Sports ball game team coach bat player stadium
Tennis racket ball net match court player serve
Baseball bat glove ball park stadium diamond pitch
Dance stage party shoe music floor club ballet
Bakery oven bread roll wheat cake butter flour
Skyline tower bridge city building roof window street
Detective clue case police spy crime mystery glass
Island palm coconut sand ship beach ocean volcano
Wood tree table pencil door forest cabin chair
Metal iron gold silver steel key coin sword
Noise horn drum thunder bell alarm speaker whistle
Time clock sand watch second minute hour calendar
Love heart rose kiss letter ring date chocolate
Mail letter stamp box paper post address package
Tea cup leaf kettle water honey lemon pot
Mountain snow peak rock goat trail boot climb
Space alien star planet rocket moon comet galaxy
Dentist tooth brush chair drill paste smile mouth
Science lab glass robot space rocket test atom
Shopping cart cash bag store mall shoe price
Weather wind rain cloud sun storm snow thunder
Soft cloud pillow cotton feather fur blanket wool
Tiny ant bee mouse seed coin pea bug
Treasure gold map jewel chest coin diamond pearl
Zodiac fish lion twins crab bull star sign
Movie popcorn film star camera theater screen ticket
Reading page book lamp story glass paper chair
Toy doll train block ball robot kite bear
Zoo lion tiger elephant zebra monkey giraffe cage
Rescue boat rope dog fire truck helicopter hero
Beach ball towel umbrella ice sand sun sea
Bicycle wheel chain road helmet bell pedal seat
Horse saddle race shoe farm rider field barn
Cave bat stone bear dark rock echo tunnel
Spider web fly bug leg silk bite shadow
Rabbit carrot ear tail jump hat grass fur
Sour lemon lime apple candy grape fruit juice
Rolling wheel ball rock dice pin barrel drum
Bath soap towel water bubble duck tub brush
City bus street light park tower shop taxi
Clothing shirt coat shoe hat dress scarf belt
Silent library mouse snow shadow night book ghost
Black cat night ink coal bat shadow coffee
White milk cloud snow ghost paper sheep tooth
Flying plane kite bird bat bug rocket balloon
Deep well ocean cave sea hole mine lake
Fairy wing magic tale wand forest castle dust
Cooking chef kitchen soup salt pan spoon fire
Earthquake ground wave crack shake rock building city
Treasure chest island pearl map gold pirate jewel
Adventure map cave mountain ship jungle bridge trail
Storm wind lightning rain wave cloud thunder snow
Hospital doctor bed nurse ambulance mask needle heart
Underground tunnel train root worm mine cave stone
`.trim().split('\n').map(line => line.toLowerCase().split(' '));

export function shuffle<T>(list:T[]):T[] {
  const result = [...list];
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

export const BOARD_SIZE=25;
