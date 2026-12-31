import {mixedThemes} from './mixed.ts';

// Everyday categories use familiar English and Roman Hindi nouns. The
// hyphenated pack can play the same categories by itself or in a mixture.
const compounds=new Map(`
baarish rain-soaked water-resistant knee-deep storm-tossed rain-swept
aasmaan sky-blue high-flying sun-kissed cloud-free star-filled
jungle tree-dwelling wild-caught man-eating long-tailed thick-skinned
samudra deep-sea salt-water coral-coloured sea-going wave-swept
diwali well-lit gift-wrapped home-made star-lit hand-painted
holi tie-dyed multi-coloured powder-pink paint-splattered water-filled
shaadi bride-to-be mother-in-law newly-wed soon-to-be black-tie
phal sun-ripened hand-picked citrus-flavoured bite-sized sweet-smelling
sabzi stir-fry farm-fresh home-grown deep-fried slow-cooked
naashta sunny-side-up hard-boiled ready-to-eat soft-boiled pan-fried
rasoi non-stick oven-safe air-fried slow-cooked heat-resistant
masala red-hot tongue-tingling extra-hot mouth-watering sweet-and-sour
cricket all-rounder run-out wicket-keeper left-handed leg-spin
school after-school well-read first-grader grown-up roll-call
sangeet sing-along high-pitched rock-and-roll off-key toe-tapping
film box-office big-screen award-winning action-packed close-up
ghar two-storey semi-detached walk-in built-in open-plan
neend half-asleep sleep-inducing wide-awake all-night sleep-deprived
sardi ice-cold snow-covered below-zero long-sleeved snow-capped
garmi sun-dried air-conditioned flip-flops short-sleeved sun-kissed
bageecha rose-coloured home-grown fresh-cut hand-picked green-fingered
pakshi feather-light red-breasted long-beaked high-flying sharp-eyed
khet farm-fresh hand-picked home-grown free-range sun-dried
gaon small-town close-knit hand-made home-grown old-fashioned
shahar high-rise rush-hour one-way fast-paced multi-storey
safar round-trip check-in carry-on take-off long-distance
pahaad high-altitude snow-capped rock-climbing steep-sided cloud-covered
nadi fast-flowing white-water free-flowing knee-deep slow-moving
registaan bone-dry sun-baked sand-covered dust-filled red-hot
shareer left-handed blue-eyed long-legged right-handed broad-shouldered
kapde t-shirt long-sleeved knee-high button-down well-dressed
gehne gold-plated diamond-studded hand-crafted rose-gold silver-plated
raja jewel-encrusted blue-blooded well-born high-ranking next-in-line
khilauna remote-controlled wind-up battery-powered hand-made soft-bodied
aspataal first-aid check-up life-saving x-ray walk-in
parivaar father-in-law step-sister great-aunt next-of-kin mother-in-law
samay tick-tock round-the-clock half-hour time-out last-minute
pyaar heart-shaped hand-in-hand head-over-heels love-struck long-distance
aag red-hot short-fused flame-proof burnt-out slow-burning
likhna felt-tip pen-and-paper hand-written fine-tipped double-spaced
bhojan home-cooked ready-to-eat deep-fried take-away mouth-watering
jaanvar four-legged long-tailed sharp-toothed cold-blooded warm-blooded
udaan high-flying take-off hot-air feather-light long-haul
meetha sugar-coated chocolate-chip ice-cream home-baked bite-sized
taala lock-up high-security password-protected double-locked pick-proof
khareedari half-price two-for-one check-out cut-price window-shopping
keede six-legged blood-sucking light-loving hard-shelled many-legged
antariksh lift-off zero-gravity light-year space-age half-moon
gol ring-shaped doughnut-shaped wheel-like coin-sized full-circle
`.trim().split('\n').map(row=>{
  const [topic,...items]=row.split(' ');
  return [topic,items] as const;
}));

export const easyThemes=mixedThemes.map(t=>({...t,duet:compounds.get(t.topic)??[]}));
