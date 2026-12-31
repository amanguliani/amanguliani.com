import {desiConcepts} from './desi.ts';
import {romanConcepts} from './connections.ts';
// Native spelling, easy-to-read Roman Hindi (with common alternative spellings),
// and a concept for the word vector model. The first term in each row is a clue.
const groups = `
बारिश:Baarish,barish,वर्षा,varsha:rain बादल:Baadal,badal:cloud छाता:Chhaata,chhata,chata:umbrella बूँद:Boond,bund,बूंद:drop बिजली:Bijli:lightning मेंढक:Mendhak,medhak:frog कीचड़:Keechad,kichad:mud
आसमान:Aasmaan,aasman,asman,आकाश,aakash,akash:sky चाँद:Chaand,chand,चांद,चंद्रमा,chandrama:moon तारा:Taara,tara:star सूरज:Sooraj,suraj,सूर्य,surya:sun पतंग:Patang:kite हवा:Hawa:wind इंद्रधनुष:Indradhanush,इन्द्रधनुष:rainbow
जंगल:Jungle,jangal,वन,van:forest शेर:Sher:lion हाथी:Haathi,hathi:elephant बंदर:Bandar:monkey हिरन:Hiran,हिरण:deer बाघ:Baagh:tiger सांप:Saanp,साँप,saap,sanp:snake
समुद्र:Samudra,samundar,समंदर,सागर,sagar:ocean मछली:Machhli,machli:fish लहर:Lahar,leher:wave नाव:Naav,nav,nau:boat मोती:Moti,motii:pearl सीप:Seep,sip:shell केकड़ा:Kekda,kekada:crab
दीवाली:Diwali,deepavali,दीपावली:festival दीया:Diya,दिया,दीप,deep:lamp पटाखा:Patakha,पटाखे,patakhe:fireworks रंगोली:Rangoli:color मिठाई:Mithai,mithaai:sweets रोशनी:Roshni,roshani,प्रकाश,prakash:light मोमबत्ती:Mombatti:candle
होली:Holi:festival रंग:Rang:color पिचकारी:Pichkari,pichkaari:water गुलाल:Gulaal,gulal:powder गुब्बारा:Gubbaara,gubbara:balloon पानी:Paani,pani,जल,jal:water गुजिया:Gujiya,गुझिया:pastry
शादी:Shaadi,shadi,विवाह,vivah:wedding दूल्हा:Dulha,doolha:groom दुल्हन:Dulhan:bride बारात:Baraat,barat:procession मेहंदी:Mehndi,mehendi,मेहँदी:henna माला:Maala,mala:garland शहनाई:Shehnai,shahnai:flute
फल:Phal,fal:fruit आम:Aam,mango:mango सेब:Seb:apple केला:Kela:banana अंगूर:Angoor,angur:grape संतरा:Santara,santra:orange अमरूद:Amrood,amrud:guava अनार:Anaar,anar:pomegranate
सब्ज़ी:Sabzi,sabji,सब्जी,सब्ज़ियाँ,सब्जियां:vegetable आलू:Aloo,alu:potato टमाटर:Tamatar:tomato प्याज़:Pyaaz,प्याज,pyaz:onion गाजर:Gaajar,gajar:carrot मटर:Matar:pea गोभी:Gobhi,gobi:cauliflower बैंगन:Baingan:eggplant
नाश्ता:Naashta,nashta,naashtaa:breakfast पराठा:Paratha,parantha,परांठा:bread चाय:Chai,chaay:tea अंडा:Anda,अण्डा:egg दूध:Doodh,dudh:milk मक्खन:Makkhan,makhan:butter पोहा:Poha:rice
रसोई:Rasoi,kitchen:kitchen तवा:Tawa,tava:pan चूल्हा:Chulha,chulha:stove चम्मच:Chammach,chamach:spoon थाली:Thaali,thali:plate कटोरी:Katori:bowl चाकू:Chaaku,chaku:knife बेलन:Belan:roller
मसाला:Masala,masaala,मसाले,masale:spice मिर्च:Mirch,मिरची,mirchi:chili हल्दी:Haldi:turmeric जीरा:Jeera,jira:cumin लौंग:Laung:clove इलायची:Elaichi,ilaichi:cardamom अदरक:Adrak:ginger
मिठाई:Mithai:sweets लड्डू:Laddoo,laddu,ladoo:sweets जलेबी:Jalebi:syrup बर्फ़ी:Barfi,बर्फी,burfi:fudge हलवा:Halwa:dessert खीर:Kheer,khir:pudding रसगुल्ला:Rasgulla:sugar
चाट:Chaat,chat:snack समोसा:Samosa:snack कचौड़ी:Kachori,कचौरी:pastry चटनी:Chutney,chatni,chutni:sauce दही:Dahi:yogurt गोलगप्पा:Golgappa,गोलगप्पे,golgappe:snack पापड़ी:Papdi,papri:cracker
क्रिकेट:Cricket,kriket:cricket बल्ला:Balla,bat:bat गेंद:Gend:ball विकेट:Wicket,wiket:wicket छक्का:Chhakka,chakka:six चौका:Chauka:four मैदान:Maidan,maidaan:field
स्कूल:School,विद्यालय,vidyalaya,पाठशाला,pathshala:school किताब:Kitaab,kitab,पुस्तक,pustak:book बस्ता:Basta:bag पेंसिल:Pencil,pensil:pencil शिक्षक:Shikshak,अध्यापक,adhyapak:teacher घंटी:Ghanti:bell कक्षा:Kaksha:class
संगीत:Sangeet,sangit:music गाना:Gaana,gana,गीत,geet:song तबला:Tabla:drum बाँसुरी:Baansuri,bansuri,बांसुरी:flute सितार:Sitar:guitar ढोल:Dhol:drum सुर:Sur:melody
फ़िल्म:Film,फिल्म,सिनेमा,cinema,bollywood,बॉलीवुड:movie परदा:Parda,पर्दा:screen हीरो:Hero:hero कैमरा:Camera,kaimra:camera टिकट:Ticket,tikat:ticket कहानी:Kahaani,kahani:story नाच:Naach,nach,नृत्य,nritya:dance
घर:Ghar,मकान,makaan:house दरवाज़ा:Darwaaza,darwaza,darvaza,दरवाजा:door खिड़की:Khidki,khirki:window छत:Chhat,chatth:roof दीवार:Deewaar,diwar,deewar:wall आँगन:Aangan,angan,आंगन:courtyard कमरा:Kamra:room
नींद:Neend,nind:sleep तकिया:Takiya:pillow सपना:Sapna,सपने,sapne:dream बिस्तर:Bistar:bed कंबल:Kambal,कम्बल:blanket रात:Raat,rat:night चादर:Chaadar,chadar:sheet
सर्दी:Sardi,ठंड,thand:winter बर्फ़:Barf,बर्फ:ice स्वेटर:Sweater:coat रजाई:Razaai,razai:blanket दस्ताना:Dastaana,dastana:glove कोहरा:Kohra:fog अलाव:Alaav,alav:fire
गर्मी:Garmi,गरमी:summer धूप:Dhoop,dhup:sunshine पंखा:Pankha:fan पसीना:Paseena,pasina:sweat शरबत:Sharbat:juice तरबूज़:Tarbuz,tarbooz,तरबूज:watermelon कुल्फ़ी:Kulfi,कुल्फी:cream
बगीचा:Bageecha,bagicha,बाग,baag:garden फूल:Phool,phul,fool,फुल:flower पत्ता:Patta,पत्ती:leaf घास:Ghaas,ghas:grass पौधा:Paudha:plant माली:Maali,mali:gardener तितली:Titli:butterfly
पक्षी:Pakshi,पंछी,panchhi,चिड़िया,chidiya:bird तोता:Tota:parrot मोर:Mor:peacock कबूतर:Kabootar,kabutar:pigeon कौआ:Kauwa,kaua,कौवा:crow उल्लू:Ullu:owl घोंसला:Ghonsla:nest
खेत:Khet,खेती,kheti:farm किसान:Kisaan,kisan:farmer मिट्टी:Mitti:soil हल:Hal:plow गेहूँ:Gehoon,gehun,गेहूं:wheat बीज:Beej,bij:seed फ़सल:Fasal,फसल:crop
गाँव:Gaon,gaanv,गांव:village कुआँ:Kuan,kua,कुआं:well बैल:Bail:bull गाय:Gaay,gai,gaai:cow भैंस:Bhains:buffalo झोपड़ी:Jhopdi:hut तालाब:Taalaab,talab:pond
शहर:Shahar,shehar:city सड़क:Sadak:road बस:Bus,bus:bus पुल:Pul:bridge बाज़ार:Bazaar,bazar,बाजार,baazaar:market गाड़ी:Gaadi,gadi:car इमारत:Imaarat,imarat:building
सफ़र:Safar,सफर,यात्रा,yatra:travel रेल:Rail,ट्रेन,train:train जहाज़:Jahaaz,jahaz,जहाज:ship नक्शा:Naksha:map पहिया:Pahiya:wheel स्टेशन:Station:station सामान:Saamaan,saman:luggage
पहाड़:Pahaad,pahad,pahar,पर्वत,parvat:mountain चोटी:Choti:peak चट्टान:Chattaan,chattan:rock झरना:Jharna:waterfall घाटी:Ghaati,ghati:valley गुफा:Gufa:cave चढ़ाई:Chadhai:climb
नदी:Nadi:river किनारा:Kinaara,kinara:shore रेत:Ret:sand धारा:Dhaara,dhara:stream घाट:Ghaat,ghat:bank पत्थर:Patthar,pathar:stone मछुआरा:Machhuaara,machhuara:fisherman
रेगिस्तान:Registaan,registan,मरुस्थल,marusthal:desert ऊँट:Oont,unt,ऊंट:camel टीला:Teela,tila:dune प्यास:Pyaas,pyas:thirst धूल:Dhool,dhul:dust काँटा:Kaanta,kanta,कांटा:thorn खजूर:Khajoor,khajur:date
शरीर:Shareer,sharir,बदन,badan:body हाथ:Haath,hath:hand पैर:Pair,पाँव,paon,पांव:foot आँख:Aankh,ankh,आंख:eye कान:Kaan,kan:ear नाक:Naak,nak:nose दाँत:Daant,dant,दांत:tooth
कपड़े:Kapde,कपड़ा,kapda:clothes साड़ी:Saari,saree,sari:silk कुर्ता:Kurta:shirt टोपी:Topi:hat जूता:Joota,juta:shoe दुपट्टा:Dupatta:scarf कमीज़:Kameez,कमीज,kameej:shirt
गहने:Gehne,गहना,gehna:jewelry अंगूठी:Angoothi,anguthi:ring चूड़ी:Choodi,chudi:bracelet हार:Haar,har:necklace पायल:Payal,paayal:anklet सोना:Sona:gold चाँदी:Chaandi,chandi,चांदी:silver
राजा:Raja,raaja:king रानी:Raani,rani:queen ताज:Taaj,taj:crown महल:Mahal:palace तलवार:Talwaar,talwar:sword सिंहासन:Singhasan:throne किला:Kila,qila,क़िला:fort
खिलौना:Khilauna,khilona,खिलौने:toy गुड़िया:Gudiya:doll लट्टू:Lattoo,lattu:top कंचा:Kancha,कंचे,kanche:marble झूला:Jhoola,jhula:swing पहेली:Paheli:puzzle
अस्पताल:Aspataal,aspatal,hospital:hospital दवा:Dawa,dava,दवाई,dawai:medicine डॉक्टर:Doctor,doktar:doctor नर्स:Nurse:nurse सुई:Sui,sooi:needle बुखार:Bukhaar,bukhar,बुख़ार:fever पट्टी:Patti,पट्टी:bandage
त्योहार:Tyohaar,tyohar,त्यौहार,tehwar,tihar:festival राखी:Rakhi:thread ढोल:Dhol:drum मेला:Mela:fair दीपक:Deepak:lamp मिठाई:Mithai:sweets रंग:Rang:color
परिवार:Parivaar,parivar,घरवाले:family माँ:Maa,ma,मां,माता,mata:mother पिता:Pita,पापा,papa:father भाई:Bhai:brother बहन:Behen,bahan:sister दादी:Daadi,dadi:grandmother नाना:Nana,naana:grandfather
समय:Samay,वक्त,वक़्त,waqt:time घड़ी:Ghadi,ghari:clock घंटा:Ghanta:hour दिन:Din:day सुबह:Subah:morning शाम:Shaam,sham:evening साल:Saal,sal:year
प्यार:Pyaar,pyar,प्रेम,prem,मोहब्बत,mohabbat,ishq,इश्क़:love दिल:Dil,हृदय,hriday:heart गुलाब:Gulaab,gulab:rose चिट्ठी:Chitthi,chithi,पत्र,patra:letter मुस्कान:Muskaan,muskan:smile तोहफ़ा:Tohfa,तोहफा,उपहार,uphaar:gift दोस्त:Dost:friend
आग:Aag,ag,अग्नि,agni:fire धुआँ:Dhuaan,dhua,धुआं:smoke लकड़ी:Lakdi:wood राख:Raakh,rakh:ash चिंगारी:Chingaari,chingari:spark माचिस:Maachis,machis:match लौ:Lau:flame
लिखना:Likhna,लेखन,lekhan:writing कलम:Kalam,क़लम,pen:pen कागज़:Kaagaz,kagaz,कागज:paper स्याही:Syaahi,syahi:ink अक्षर:Akshar:letter शब्द:Shabd:word डायरी:Diary:journal
भोजन:Bhojan,खाना,khana,khaana:food रोटी:Roti:bread चावल:Chaawal,chawal:rice दाल:Daal,dal:lentils अचार:Achaar,achar:pickle नमक:Namak:salt पनीर:Paneer:cheese
जानवर:Jaanvar,janwar,jaanwar,पशु,pashu:animal कुत्ता:Kutta:dog बिल्ली:Billi:cat खरगोश:Khargosh:rabbit घोड़ा:Ghoda:horse बकरी:Bakri:goat भालू:Bhaalu,bhalu:bear
उड़ान:Udaan,udan,उड़ना,udna:flight पंख:Pankh:wing विमान:Vimaan,viman,हवाईजहाज़:plane चील:Cheel:eagle पतंग:Patang:kite गुब्बारा:Gubbaara:balloon बादल:Baadal:cloud
मीठा:Meetha,mitha,sweet:sweet शहद:Shahad:honey चीनी:Cheeni,chini,शक्कर,shakkar:sugar गुड़:Gud,jaggery:sugar लड्डू:Laddoo:sweets जलेबी:Jalebi:syrup खीर:Kheer:pudding
खट्टा:Khatta:sour नींबू:Neembu,nimbu,नीम्बू:lemon इमली:Imli:tamarind अचार:Achaar:pickle दही:Dahi:yogurt संतरा:Santara:orange कच्चा:Kachcha,kaccha:raw
लाल:Laal,lal:red टमाटर:Tamatar:tomato गुलाब:Gulaab:rose मिर्च:Mirch:chili सेब:Seb:apple अनार:Anaar:pomegranate खून:Khoon,khun,blood,रक्त,rakt:blood
हरा:Hara,हरी,hari:green घास:Ghaas:grass पेड़:Ped,per,वृक्ष,vriksh:tree पत्ता:Patta:leaf तोता:Tota:parrot मटर:Matar:pea मेंढक:Mendhak:frog
पीला:Peela,pila:yellow हल्दी:Haldi:turmeric केला:Kela:banana सूरज:Sooraj:sun आम:Aam:mango नींबू:Neembu:lemon सरसों:Sarson:mustard
सफ़ेद:Safed,सफेद,सफ़ेद,सफ़ेद:white दूध:Doodh:milk बादल:Baadal:cloud बर्फ़:Barf:ice चावल:Chaawal:rice दाँत:Daant:tooth कपास:Kapaas,kapas:cotton
ताला:Taala,tala:lock चाबी:Chaabi,chabi:key दरवाज़ा:Darwaaza:door संदूक:Sandook,sanduk:chest तिजोरी:Tijori:safe ख़ज़ाना:Khazaana,khazana,खजाना:treasure पहरा:Pehra:guard
खरीदारी:Khareedari,kharidari:shopping दुकान:Dukaan,dukan:shop थैला:Thaila:bag ग्राहक:Grahak:customer दाम:Daam:price तराज़ू:Taraazu,tarazu,तराजू:scale रुपया:Rupaya,rupaye:rupee
कीड़े:Keede,kide,कीड़ा,keeda:insects चींटी:Cheenti,chinti:ant मधुमक्खी:Madhumakkhi:bee मक्खी:Makkhi:fly मच्छर:Machhar:mosquito जुगनू:Jugnu:firefly भँवरा:Bhanwra,bhanwara,भंवरा:bee
अंतरिक्ष:Antariksh,antariksha:space ग्रह:Grah:planet रॉकेट:Rocket:rocket मंगल:Mangal:mars शनि:Shani:saturn उपग्रह:Upgrah,upagrah:satellite धूमकेतु:Dhoomketu,dhumketu:comet
स्नान:Snaan,snan,नहाना,nahana:bath साबुन:Saabun,sabun:soap बाल्टी:Baalti,balti:bucket तौलिया:Tauliya:towel नल:Nal:tap झाग:Jhaag,jhag:foam मग:Mag,mug:mug
फ़र्नीचर:Furniture,फर्नीचर:furniture कुर्सी:Kursi:chair मेज़:Mez,मेज:table अलमारी:Almaari,almari:cabinet सोफ़ा:Sofa,सोफा:sofa पलंग:Palang:bed दराज़:Daraaz,daraz,दराज:drawer
गोल:Gol:round गेंद:Gend:ball पहिया:Pahiya:wheel चाँद:Chaand:moon लड्डू:Laddoo:sweets रोटी:Roti:bread सिक्का:Sikka:coin
`.trim().split('\n');

// Common alternative clues beyond the cards, used by the same model as the deck.
const extra = `
मौसम:Mausam:weather बरसात:Barsaat,barsat,सावन,saavan,sawan,मानसून,monsoon:rain तूफ़ान:Toofaan,toofan,तूफान:storm ठंडा:Thanda,cold:cold गरम:Garam,गर्म,garm:hot
गाना:Gaana:song आवाज़:Aawaaz,आवाज,awaz:voice धुन:Dhun:tune ताल:Taal:rhythm नृत्य:Nritya:dance मज़ा:Maza,मजा:fun खुशी:Khushi,ख़ुशी:joy
उत्सव:Utsav:festival पूजा:Pooja,puja:prayer मंदिर:Mandir:temple भगवान:Bhagwan,bhagvaan:god रोली:Roli:powder दीपोत्सव:Deepotsav:festival
सवेरा:Savera:dawn दोपहर:Dopahar:afternoon अँधेरा:Andhera,अंधेरा:dark उजाला:Ujaala,ujala:light चमक:Chamak:shine चाँदनी:Chaandni,chandni,चांदनी:moonlight
नदी:Nadi:river झील:Jheel,jhil:lake तैरना:Tairna,तैराकी,tairaki:swim जाल:Jaal:net समुद्री:Samudri:marine किनारा:Kinara:shore जलचर:Jalchar:aquatic
मिट्टी:Mitti:soil धरती:Dharti,पृथ्वी,prithvi:earth ज़मीन:Zameen,zamin,जमीन:land हरियाली:Hariyali:green प्रकृति:Prakriti:nature बाग़:Baag:garden
पौधे:Paudhe:plant फसल:Fasal:crop सब्ज़ियाँ:Sabziyan:vegetable हरापन:Harapan:green बीज:Beej:seed ठंडक:Thandak:cold धातु:Dhaatu,dhatu:metal आभूषण:Abhushan:jewelry
स्वाद:Swaad,swad:taste तीखा:Teekha,tikha:spicy नमकीन:Namkeen,namkin:salty भूख:Bhookh,bhukh:hunger पकवान:Pakwaan,pakwan:dish पकाना:Pakaana,pakana:cooking रसोइया:Rasoiya:chef
खेल:Khel,खेलकूद,khelkood:game खिलाड़ी:Khilaadi,khiladi:player जीत:Jeet:win दौड़:Daud,daur:race तेज़:Tez,तेज:fast चाल:Chaal:move मैच:Match:game रन:Run:run खेलना:Khelna:play
भारत:Bharat,हिंदुस्तान,hindustan:india भारतीय:Bharatiya,bhartiya:indian देसी:Desi:indian त्योहार:Tyohaar:festival पैसा:Paisa,पैसे,paise:money रुपया:Rupaya,रुपये,rupaye:rupee
जादू:Jaadu,jadu:magic सपना:Sapna:dream बचपन:Bachpan:childhood बच्चा:Baccha,bachcha,बच्चे,bachche:child पढ़ाई:Padhai:study पढ़ना:Padhna:reading ज्ञान:Gyaan,gyan:knowledge शिक्षा:Shiksha:education
हँसी:Hansi,हंसी:laughter आँसू:Aansoo,aansu,आंसू:tears चेहरा:Chehra:face सुंदर:Sundar,सुन्दर:beautiful सुंदरता:Sundarta:beauty दोस्ती:Dosti:friendship रिश्ता:Rishta:relationship
काला:Kaala,kala:black नीला:Neela,nila:blue गुलाबी:Gulabi:pink भूरा:Bhoora,bhura:brown नारंगी:Narangi:orange बैंगनी:Baingani:purple रंगीन:Rangeen,rangin:colorful
राजदरबार:Rajdarbar,दरबार,darbar:royal शाही:Shaahi,shahi:royal लड़ाई:Ladaai,ladai:battle युद्ध:Yuddh,yudh:war रक्षा:Raksha:protection रास्ता:Raasta,rasta:road पहाड़ी:Pahadi:hills
कला:Kala:art चित्र:Chitra,तस्वीर,tasveer:picture चित्रकार:Chitrakar:painter ज़िंदगी:Zindagi,जिंदगी,जीवन,jeevan:life डर:Dar:fear बीमारी:Beemari,bimari:illness इलाज:Ilaaj,ilaj:treatment
`.trim();

export type Language='en'|'mix'|'hi';
type Term={native:string,roman:string,meaning:string};
const nativeWords=new Map<string,Term>();
const spellings=new Map<string,Term>();
function key(s:string){
  return s.trim().toLowerCase().normalize('NFD').replace(/[\u093c\u200c\u200d]/g,'').replace(/ँ/g,'ं');
}
function parse(raw:string){
  const [native,alternatives,meaning]=raw.split(':');
  const [roman,...other]=alternatives.split(',');
  const term=nativeWords.get(native)??{native,roman,meaning};
  nativeWords.set(native,term);
  for(const s of [native,roman,...other])if(!spellings.has(key(s)))spellings.set(key(s),term);
  return native;
}
export const hindiThemes=groups.map(row=>row.split(' ').map(parse));
extra.split(/\s+/).forEach(parse);
export const hindiTerm=(s:string)=>spellings.get(key(s))??nativeWords.get(s);
export const romanize=(s:string)=>nativeWords.get(s)?.roman;
export function hindiKeyword(s:string){return hindiTerm(s)?.meaning??romanConcepts.get(s.toLowerCase())??desiConcepts.get(s.toLowerCase())??s}
export function canonicalHindi(s:string){return hindiTerm(s)?.native??s}
