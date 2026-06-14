'use strict';

// 25 themes × 20 words — zero cross-theme duplicates
const WORD_THEMES = {
  nature: {
    id:'nature', name:'Nature', icon:'🌿',
    primaryColor:'#2d6a4f', secondaryColor:'#52b788', accentColor:'#95d5b2',
    bgGradient:'linear-gradient(135deg,#081c15 0%,#1b4332 50%,#2d6a4f 100%)',
    description:'Landscapes & terrain',
    words:['FOREST','RIVER','MOUNTAIN','VALLEY','CANYON','DESERT','SWAMP','MEADOW',
           'GLACIER','VOLCANO','WATERFALL','JUNGLE','SAVANNA','TUNDRA','CLIFF',
           'ISLAND','LAGOON','CAVERN','PLATEAU','PRAIRIE']
  },
  landanimals: {
    id:'landanimals', name:'Land Animals', icon:'🦁',
    primaryColor:'#8b4513', secondaryColor:'#cd853f', accentColor:'#daa520',
    bgGradient:'linear-gradient(135deg,#1a0800 0%,#3d1a00 50%,#7b3f00 100%)',
    description:'Wild land creatures',
    words:['LION','TIGER','ELEPHANT','GIRAFFE','ZEBRA','GORILLA','CHEETAH','LEOPARD',
           'RHINOCEROS','KANGAROO','KOALA','PANDA','WOLF','BEAR','FOX',
           'RABBIT','SQUIRREL','HEDGEHOG','CHIMPANZEE','HIPPOPOTAMUS']
  },
  oceanlife: {
    id:'oceanlife', name:'Ocean Life', icon:'🐋',
    primaryColor:'#023e8a', secondaryColor:'#0096c7', accentColor:'#90e0ef',
    bgGradient:'linear-gradient(135deg,#03045e 0%,#023e8a 50%,#0077b6 100%)',
    description:'Creatures of the deep',
    words:['DOLPHIN','WHALE','SHARK','OCTOPUS','JELLYFISH','SEAHORSE','LOBSTER','STARFISH',
           'SQUID','PIRANHA','SALMON','BARRACUDA','MANATEE','WALRUS','SEAL',
           'ORCA','SWORDFISH','MANTA','STINGRAY','ANGLERFISH']
  },
  birds: {
    id:'birds', name:'Birds', icon:'🦅',
    primaryColor:'#5c4033', secondaryColor:'#8d6e63', accentColor:'#bcaaa4',
    bgGradient:'linear-gradient(135deg,#1a0f0a 0%,#3e2723 50%,#5d4037 100%)',
    description:'Wings of the world',
    words:['EAGLE','FALCON','HAWK','PARROT','TOUCAN','FLAMINGO','PEACOCK','OSTRICH',
           'PELICAN','HERON','ALBATROSS','SPARROW','ROBIN','CROW','OWL',
           'WOODPECKER','PENGUIN','HUMMINGBIRD','STORK','KINGFISHER']
  },
  sports: {
    id:'sports', name:'Sports', icon:'⚽',
    primaryColor:'#003566', secondaryColor:'#0077b6', accentColor:'#00b4d8',
    bgGradient:'linear-gradient(135deg,#001219 0%,#001d3d 50%,#003566 100%)',
    description:'Athletic competitions',
    words:['FOOTBALL','BASKETBALL','TENNIS','BASEBALL','CRICKET','RUGBY','VOLLEYBALL',
           'SWIMMING','CYCLING','SKIING','BOXING','WRESTLING','ARCHERY','FENCING',
           'GYMNASTICS','ROWING','SAILING','MARATHON','SURFING','POLO']
  },
  technology: {
    id:'technology', name:'Technology', icon:'💻',
    primaryColor:'#4a0e8f', secondaryColor:'#7b2fff', accentColor:'#c77dff',
    bgGradient:'linear-gradient(135deg,#03001c 0%,#10002b 50%,#240046 100%)',
    description:'Digital world',
    words:['COMPUTER','SOFTWARE','INTERNET','ALGORITHM','DATABASE','NETWORK','PROCESSOR',
           'KEYBOARD','WIRELESS','BLUETOOTH','ROBOTICS','BANDWIDTH','FIREWALL',
           'ENCRYPTION','PROTOCOL','BLOCKCHAIN','COMPILER','QUANTUM','BROWSER','FIRMWARE']
  },
  food: {
    id:'food', name:'Food & Drinks', icon:'🍕',
    primaryColor:'#9d0208', secondaryColor:'#e85d04', accentColor:'#f48c06',
    bgGradient:'linear-gradient(135deg,#240000 0%,#6a040f 50%,#9d0208 100%)',
    description:'Culinary delights',
    words:['PIZZA','SUSHI','BURGER','PASTA','STEAK','TACOS','CURRY','RAMEN',
           'RISOTTO','PAELLA','FONDUE','CROISSANT','CHEESECAKE','TIRAMISU','ESPRESSO',
           'LEMONADE','SMOOTHIE','COCKTAIL','CAPPUCCINO','HUMMUS']
  },
  geography: {
    id:'geography', name:'Geography', icon:'🗺️',
    primaryColor:'#005f73', secondaryColor:'#0a9396', accentColor:'#94d2bd',
    bgGradient:'linear-gradient(135deg,#001219 0%,#005f73 50%,#0a9396 100%)',
    description:'World rivers, ranges & regions',
    words:['AMAZON','HIMALAYA','SAHARA','PACIFIC','ATLANTIC','ARCTIC','SERENGETI',
           'KILIMANJARO','EVEREST','PATAGONIA','NILE','MISSISSIPPI','DANUBE','YANGTZE',
           'GANGES','EUPHRATES','GOBI','ORINOCO','VICTORIA','TIGRIS']
  },
  music: {
    id:'music', name:'Music', icon:'🎸',
    primaryColor:'#6d023a', secondaryColor:'#c9184a', accentColor:'#ff4d6d',
    bgGradient:'linear-gradient(135deg,#1a0010 0%,#6d023a 50%,#800f5c 100%)',
    description:'Musical instruments',
    words:['GUITAR','PIANO','VIOLIN','TRUMPET','SAXOPHONE','DRUMS','CELLO','CLARINET',
           'FLUTE','BANJO','TROMBONE','HARMONICA','MANDOLIN','UKULELE','OBOE',
           'BASSOON','ACCORDION','HARP','LUTE','SITAR']
  },
  science: {
    id:'science', name:'Science', icon:'🔬',
    primaryColor:'#004e89', secondaryColor:'#1a759f', accentColor:'#52b69a',
    bgGradient:'linear-gradient(135deg,#001a2c 0%,#004e89 50%,#1a759f 100%)',
    description:'Physics, chemistry & biology',
    words:['ATOM','ELECTRON','PROTON','NEUTRON','MOLECULE','ELEMENT','REACTION',
           'ENTROPY','VELOCITY','MOMENTUM','FREQUENCY','PRESSURE','DENSITY','CATALYST',
           'POLYMER','ISOTOPE','NEUTRINO','PHOTON','SPECTRUM','OSMOSIS']
  },
  cinema: {
    id:'cinema', name:'Cinema & TV', icon:'🎬',
    primaryColor:'#3a0ca3', secondaryColor:'#7209b7', accentColor:'#f72585',
    bgGradient:'linear-gradient(135deg,#10002b 0%,#3a0ca3 50%,#560bad 100%)',
    description:'The world of film & television',
    words:['DIRECTOR','SCREENPLAY','CHARACTER','DIALOGUE','PRODUCER','COSTUME','EDITING',
           'THRILLER','DOCUMENTARY','FRANCHISE','SEQUEL','PREMIERE','BROADCAST',
           'STREAMING','BLOCKBUSTER','ACTRESS','SUBPLOT','STUDIO','CASTING','ANIMATION']
  },
  history: {
    id:'history', name:'History', icon:'⚔️',
    primaryColor:'#7c4a03', secondaryColor:'#b07d2a', accentColor:'#e0a458',
    bgGradient:'linear-gradient(135deg,#1a0a00 0%,#603813 50%,#7d4e1f 100%)',
    description:'Ages, empires & revolutions',
    words:['PHARAOH','EMPEROR','PYRAMID','COLOSSEUM','RENAISSANCE','REVOLUTION','CONQUEST',
           'DYNASTY','MEDIEVAL','CRUSADE','FEUDAL','IMPERIAL','REPUBLIC','DEMOCRACY',
           'MONARCHY','REFORMATION','GLADIATOR','CIVILIZATION','EXPEDITION','COLONIST']
  },
  space: {
    id:'space', name:'Space', icon:'🚀',
    primaryColor:'#1a1a4e', secondaryColor:'#4040a0', accentColor:'#8888ee',
    bgGradient:'linear-gradient(135deg,#000005 0%,#0a0a30 50%,#1a1a4e 100%)',
    description:'Stars, planets & cosmos',
    words:['GALAXY','NEBULA','ASTEROID','COMET','SUPERNOVA','PULSAR','QUASAR','COSMOS',
           'ORBIT','ECLIPSE','TELESCOPE','ASTRONAUT','SHUTTLE','BLACKHOLE','AURORA',
           'SATELLITE','CONSTELLATION','EXOPLANET','METEOR','SOLSTICE']
  },
  colors: {
    id:'colors', name:'Colors & Art', icon:'🎨',
    primaryColor:'#6a0dad', secondaryColor:'#b048b5', accentColor:'#e899dc',
    bgGradient:'linear-gradient(135deg,#1a0028 0%,#4b0082 50%,#6a0dad 100%)',
    description:'Shades, hues & palettes',
    words:['CRIMSON','SCARLET','INDIGO','VIOLET','TURQUOISE','COBALT','MAGENTA',
           'VERMILLION','CERULEAN','OCHRE','SIENNA','IVORY','AZURE','BRONZE',
           'CHARTREUSE','MAUVE','MAROON','SAFFRON','LAVENDER','TEAL']
  },
  professions: {
    id:'professions', name:'Professions', icon:'👔',
    primaryColor:'#1b4332', secondaryColor:'#40916c', accentColor:'#74c69d',
    bgGradient:'linear-gradient(135deg,#081c15 0%,#1b4332 50%,#2d6a4f 100%)',
    description:'Careers & occupations',
    words:['DOCTOR','LAWYER','ENGINEER','ARCHITECT','JOURNALIST','PROFESSOR','DETECTIVE',
           'SURGEON','DIPLOMAT','ECONOMIST','PHILOSOPHER','PSYCHOLOGIST','ASTRONOMER',
           'PHARMACIST','VETERINARIAN','CARTOGRAPHER','ARCHAEOLOGIST','GEOLOGIST',
           'LIBRARIAN','PROGRAMMER']
  },
  vehicles: {
    id:'vehicles', name:'Vehicles', icon:'🚗',
    primaryColor:'#2d3436', secondaryColor:'#636e72', accentColor:'#b2bec3',
    bgGradient:'linear-gradient(135deg,#0a0c0d 0%,#1e2224 50%,#2d3436 100%)',
    description:'Transport on land, sea & air',
    words:['AIRPLANE','HELICOPTER','SUBMARINE','MOTORCYCLE','LOCOMOTIVE','HOVERCRAFT',
           'CATAMARAN','DIRIGIBLE','ZEPPELIN','LIMOUSINE','BULLDOZER','EXCAVATOR',
           'TUGBOAT','MONORAIL','RICKSHAW','GONDOLA','SCOOTER','TROLLEY',
           'AMBULANCE','SKATEBOARD']
  },
  plants: {
    id:'plants', name:'Plants & Flowers', icon:'🌸',
    primaryColor:'#606c38', secondaryColor:'#8a9a5b', accentColor:'#c4d47e',
    bgGradient:'linear-gradient(135deg,#1a1f0a 0%,#3d4a1a 50%,#606c38 100%)',
    description:'Flora from around the world',
    words:['ROSE','TULIP','ORCHID','DAISY','LILAC','JASMINE','SUNFLOWER','PEONY',
           'DAHLIA','MAGNOLIA','CHRYSANTHEMUM','HYDRANGEA','FERN','CACTUS','BAMBOO',
           'BONSAI','SEQUOIA','SYCAMORE','WISTERIA','THISTLE']
  },
  architecture: {
    id:'architecture', name:'Architecture', icon:'🏛️',
    primaryColor:'#5c4827', secondaryColor:'#8d7340', accentColor:'#c9a96e',
    bgGradient:'linear-gradient(135deg,#1a1208 0%,#3d3015 50%,#5c4827 100%)',
    description:'Great structures & buildings',
    words:['CATHEDRAL','SKYSCRAPER','MOSQUE','BASILICA','PAGODA','FORTRESS','CITADEL',
           'MINARET','ROTUNDA','STEEPLE','BUTTRESS','COLONNADE','PORTICO','ARCHWAY',
           'PAVILION','AMPHITHEATER','OBELISK','AQUEDUCT','LIGHTHOUSE','DRAWBRIDGE']
  },
  fashion: {
    id:'fashion', name:'Fashion', icon:'👗',
    primaryColor:'#8e2de2', secondaryColor:'#b44fd4', accentColor:'#d4a0ee',
    bgGradient:'linear-gradient(135deg,#1e0036 0%,#4a0870 50%,#6b0fa8 100%)',
    description:'Style, fabrics & design',
    words:['CASHMERE','VELVET','SEQUINS','CORDUROY','CHIFFON','PAISLEY','TWEED',
           'DENIM','LINEN','SATIN','ORGANZA','BROCADE','TARTAN','BLAZER','CARDIGAN',
           'TRENCHCOAT','TUXEDO','STILETTO','NEGLIGEE','PANTSUIT']
  },
  weather: {
    id:'weather', name:'Weather', icon:'⛈️',
    primaryColor:'#1a3a5c', secondaryColor:'#2e6da4', accentColor:'#66aadd',
    bgGradient:'linear-gradient(135deg,#080e18 0%,#1a3050 50%,#1a3a5c 100%)',
    description:'Forces of the atmosphere',
    words:['THUNDERSTORM','HURRICANE','TORNADO','BLIZZARD','DROUGHT','HAILSTORM',
           'MONSOON','TYPHOON','CYCLONE','LIGHTNING','RAINBOW','SUNSHINE','SNOWFALL',
           'HEATWAVE','AVALANCHE','SANDSTORM','OVERCAST','DRIZZLE','GALE','FOGBANK']
  },
  mythology: {
    id:'mythology', name:'Mythology', icon:'⚡',
    primaryColor:'#7b0000', secondaryColor:'#c00000', accentColor:'#ff6060',
    bgGradient:'linear-gradient(135deg,#200000 0%,#5a0000 50%,#7b0000 100%)',
    description:'Gods, monsters & legends',
    words:['ZEUS','POSEIDON','ATHENA','APOLLO','ARTEMIS','HERCULES','MEDUSA','MINOTAUR',
           'CENTAUR','PHOENIX','DRAGON','GRIFFIN','UNICORN','MERMAID','KRAKEN',
           'TITAN','OLYMPUS','CHIMERA','ODYSSEY','LEVIATHAN']
  },
  countries: {
    id:'countries', name:'Countries', icon:'🌍',
    primaryColor:'#0d6e3d', secondaryColor:'#1da462', accentColor:'#56d49c',
    bgGradient:'linear-gradient(135deg,#03200f 0%,#07401e 50%,#0d6e3d 100%)',
    description:'Nations of the world',
    words:['AUSTRALIA','ARGENTINA','BRAZIL','CANADA','DENMARK','ETHIOPIA','FINLAND',
           'GERMANY','HUNGARY','ICELAND','JAMAICA','KENYA','LEBANON','MOROCCO',
           'NORWAY','PORTUGAL','SINGAPORE','THAILAND','URUGUAY','VIETNAM']
  },
  humanbody: {
    id:'humanbody', name:'Human Body', icon:'🧠',
    primaryColor:'#b5194a', secondaryColor:'#e63870', accentColor:'#ff80a8',
    bgGradient:'linear-gradient(135deg,#30000c 0%,#700020 50%,#9e0035 100%)',
    description:'Anatomy & physiology',
    words:['SKELETON','CEREBRUM','STERNUM','TRACHEA','ESOPHAGUS','PANCREAS','GALLBLADDER',
           'APPENDIX','CEREBELLUM','PITUITARY','DIAPHRAGM','LIGAMENT','CARTILAGE',
           'VERTEBRAE','TENDON','ARTERY','CORNEA','RETINA','COCHLEA','FEMUR']
  },
  mathematics: {
    id:'mathematics', name:'Mathematics', icon:'📐',
    primaryColor:'#005082', secondaryColor:'#0077b6', accentColor:'#48cae4',
    bgGradient:'linear-gradient(135deg,#001525 0%,#002d4d 50%,#004070 100%)',
    description:'Numbers, formulas & proofs',
    words:['ALGEBRA','CALCULUS','GEOMETRY','TOPOLOGY','FACTORIAL','FIBONACCI','THEOREM',
           'HYPOTHESIS','VARIABLE','EQUATION','INTEGRAL','DERIVATIVE','MATRIX','VECTOR',
           'POLYNOMIAL','LOGARITHM','FRACTION','INTEGER','TANGENT','ELLIPSE']
  },
  literature: {
    id:'literature', name:'Literature', icon:'📚',
    primaryColor:'#4a2040', secondaryColor:'#7a3065', accentColor:'#b070a0',
    bgGradient:'linear-gradient(135deg,#120a10 0%,#301525 50%,#4a2040 100%)',
    description:'Art, stories & poetry',
    words:['CANVAS','PORTRAIT','SCULPTURE','ABSTRACT','WATERCOLOR','SURREALISM','CUBISM',
           'BAROQUE','MODERNISM','SONNET','METAPHOR','ALLEGORY','PROTAGONIST','NARRATIVE',
           'BALLAD','HAIKU','TRAGEDY','COMEDY','SATIRE','ANTHOLOGY']
  }
};

const DIFFICULTIES = {
  easy:   { id:'easy',   name:'Easy',   icon:'🟢', gridSize:10, wordCount:8,  timeLimit:600, scoreMultiplier:1.0, description:'Horizontal & vertical, 8 words',  detail:'10×10 grid · 10 min' },
  medium: { id:'medium', name:'Medium', icon:'🟡', gridSize:15, wordCount:12, timeLimit:480, scoreMultiplier:1.5, description:'All directions, 12 words',          detail:'15×15 grid · 8 min'  },
  hard:   { id:'hard',   name:'Hard',   icon:'🟠', gridSize:20, wordCount:16, timeLimit:360, scoreMultiplier:2.0, description:'All directions + reverse, 16 words', detail:'20×20 grid · 6 min'  },
  expert: { id:'expert', name:'Expert', icon:'🔴', gridSize:25, wordCount:20, timeLimit:240, scoreMultiplier:3.0, description:'Maximum challenge, 20 words',        detail:'25×25 grid · 4 min'  }
};

const HIGHLIGHT_COLORS = [
  {bg:'rgba(255,107,107,0.72)', text:'#fff', border:'#ff6b6b'},
  {bg:'rgba(78,205,196,0.72)',  text:'#fff', border:'#4ecdc4'},
  {bg:'rgba(69,183,209,0.72)',  text:'#fff', border:'#45b7d1'},
  {bg:'rgba(150,206,180,0.72)', text:'#fff', border:'#96ceb4'},
  {bg:'rgba(255,220,100,0.80)', text:'#333', border:'#ffd700'},
  {bg:'rgba(221,160,221,0.72)', text:'#fff', border:'#dda0dd'},
  {bg:'rgba(152,216,200,0.72)', text:'#fff', border:'#98d8c8'},
  {bg:'rgba(247,176,62,0.80)',  text:'#333', border:'#f7b03e'},
  {bg:'rgba(187,143,206,0.72)', text:'#fff', border:'#bb8fce'},
  {bg:'rgba(100,190,233,0.72)', text:'#fff', border:'#64bee9'},
  {bg:'rgba(240,178,122,0.72)', text:'#fff', border:'#f0b27a'},
  {bg:'rgba(130,224,170,0.72)', text:'#fff', border:'#82e0aa'},
  {bg:'rgba(241,148,138,0.72)', text:'#fff', border:'#f1948a'},
  {bg:'rgba(134,196,241,0.72)', text:'#333', border:'#86c4f1'},
  {bg:'rgba(170,215,160,0.72)', text:'#333', border:'#aad7a0'},
  {bg:'rgba(255,160,180,0.72)', text:'#333', border:'#ffa0b4'},
  {bg:'rgba(140,200,255,0.72)', text:'#333', border:'#8cc8ff'},
  {bg:'rgba(200,160,255,0.72)', text:'#fff', border:'#c8a0ff'},
  {bg:'rgba(255,210,140,0.80)', text:'#333', border:'#ffd28c'},
  {bg:'rgba(160,240,200,0.72)', text:'#333', border:'#a0f0c8'}
];

const TR_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const COLOR_THEMES = {
  dark:     { id:'dark',     name:'Dark',     icon:'🌑', bodyClass:'' },
  light:    { id:'light',    name:'Light',    icon:'☀️', bodyClass:'ct-light' },
  ocean:    { id:'ocean',    name:'Ocean',    icon:'🌊', bodyClass:'ct-ocean' },
  forest:   { id:'forest',   name:'Forest',   icon:'🌲', bodyClass:'ct-forest' },
  sunset:   { id:'sunset',   name:'Sunset',   icon:'🌅', bodyClass:'ct-sunset' },
  midnight: { id:'midnight', name:'Midnight', icon:'🌃', bodyClass:'ct-midnight' }
};
