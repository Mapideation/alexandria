// at: what to look at [x, z]; fly: distance, turn (deg, 0 = camera south of it looking north), tilt (deg), height of the look point; go: where a ride starts [x, z] and what it faces
export const PLACES = [
  ['الميناء الشرقي', 'Eastern Harbour', 'الخليج الذي قامت حوله الإسكندرية القديمة، واليوم مرسى لمراكب الصيد.', 'The bay that ancient Alexandria grew around. Today fishing boats moor here.', [-350, -620], [1900, 20, 27, 0], [-820, -330], [-700, -160]],
  ['ساحل الإسكندرية', 'The whole coast', 'من قلعة قايتباي غربًا إلى المنتزه شرقًا.', 'From Qaitbay Citadel in the west to Montazah in the east.', [2300, -1500], [4300, -50, 19, 0], [2300, -1720], [2700, -2050]],
  ['قلعة قايتباي', 'Qaitbay Citadel', 'بناها السلطان قايتباي سنة 1477 في موقع منارة الإسكندرية القديمة.', 'Built by Sultan Qaitbay in 1477, where the ancient lighthouse once stood.', [-1370, -1540], [215, 28, 20, 8], [-1465, -1395], [-1385, -1540]],
  ['المرسى أبو العباس', 'Abu al-Abbas Mosque', 'صمم مبناه الحالي المعماري ماريو روسي في القرن العشرين.', 'Architect Mario Rossi designed today’s building in the 20th century.', [-1696, -628], [185, 62, 20, 20], [-1570, -590], [-1696, -628]],
  ['بحري والأنفوشي', 'Bahary and Anfoushi', 'الحي القديم بين المينائين، بشوارعه الضيقة وأسواق السمك.', 'The old quarter between the two harbours, with narrow streets and fish markets.', [-1750, -420], [640, 38, 32, 0], [-1560, -330], [-1700, -480]],
  ['الجندي المجهول', 'Unknown Soldier', 'أعمدة بيضاء في نصف دائرة تواجه البحر عند المنشية.', 'A half circle of white columns facing the sea at Mansheya.', [-596, 6], [125, 192, 17, 6], [-560, -75], [-598, 6]],
  ['ميدان المنشية', 'Mansheya Square', 'يتوسطه تمثال محمد علي باشا للنحات ألفريد جاكمار.', 'Alfred Jacquemart’s statue of Muhammad Ali Pasha stands at its centre.', [-672, 291], [150, 200, 20, 6], [-560, 280], [-672, 291]],
  ['محطة الرمل', 'Raml Station', 'ميدان سعد زغلول ومقاهي وسط البلد على بعد خطوات من البحر.', 'Saad Zaghloul Square and the downtown cafés, a few steps from the sea.', [-40, -90], [185, 205, 24, 6], [-75, -170], [-57, -101]],
  ['القائد إبراهيم', 'Al-Qaed Ibrahim', 'مسجد معروف بمئذنته الرشيقة قرب الكورنيش.', 'A mosque known for its slender minaret, close to the Corniche.', [374, -364], [150, 214, 16, 20], [420, -480], [380, -364]],
  ['مكتبة الإسكندرية', 'Bibliotheca Alexandrina', 'افتُتحت سنة 2002. قرص مائل قطره 160 مترًا وجدار جرانيت منقوش بحروف العالم.', 'Opened in 2002: a tilted disc 160 m across, with a granite wall carved with the world’s letters.', [866, -975], [290, 208, 25, 6], [735, -1040], [881, -979]],
  ['كورنيش الإسكندرية', 'The Corniche', 'طريق الجيش على البحر، بالنخيل والمقاعد والكتل الخرسانية.', 'Al Geish Road along the sea, with palms, benches and concrete blocks.', [190, -395], [250, -22, 15, 2], [120, -345], [420, -560]],
  ['المسرح الروماني', 'Roman Theatre', 'مدرجات من الرخام الأبيض في كوم الدكة.', 'Tiers of white marble seats at Kom el-Dikka.', [360, 604], [62, 20, 32, 2], [465, 560], [360, 604]],
  ['عمود السواري', 'Pompey’s Pillar', 'عمود من جرانيت أسوان الأحمر ارتفاعه نحو 27 مترًا، أقيم للإمبراطور دقلديانوس.', 'A column of red Aswan granite about 27 m tall, raised for the emperor Diocletian.', [-343, 1931], [105, 25, 12, 14], [-262, 1990], [-343, 1931]],
  ['شارع فؤاد', 'Fouad Street', 'اسمه اليوم طريق الحرية، ويتبع مسار الطريق الكانوبي في المدينة القديمة.', 'Now Al Horeya Road. It follows the Canopic Way of the ancient city.', [500, 255], [300, 62, 26, 0], [600, 227], [400, 316]],
  ['كوبري ستانلي', 'Stanley Bridge', 'كوبري بأبراج فوق خليج ستانلي، افتُتح سنة 2001.', 'A bridge with towers over Stanley Bay, opened in 2001.', [4625, -3880], [330, 140, 14, 4], [4742, -3985], [4515, -3784]],
  ['سان ستيفانو', 'San Stefano', 'أبراج على الكورنيش في موقع الفندق والكازينو القديم.', 'Towers on the Corniche, where the old hotel and casino once stood.', [6330, -5030], [520, 160, 17, 40], [6180, -5010], [6348, -5045]],
  ['متحف المجوهرات الملكية', 'Royal Jewellery Museum', 'مقتنيات أسرة محمد علي في قصر بحي زيزينيا.', 'Treasures of the Muhammad Ali family in a palace in Zizinia.', [6007, -4518], [190, 35, 30, 4], [6040, -4560], [6007, -4518]],
  ['قصر المنتزه', 'Montazah Palace', 'قصر الحرملك الذي بناه الملك فؤاد الأول سنة 1932 وسط حدائق على البحر.', 'The Haramlik, built by King Fuad I in 1932 among seaside gardens.', [11106, -9668], [235, 205, 19, 14], [11050, -9740], [11106, -9668]],
];
// what differs before 1970: the library, the bridge and the towers were not there yet
export const BEFORE = {
  9: ['الشاطبي', 'Chatby', 'حديقة متخيلة في الموقع الذي قامت عليه مكتبة الإسكندرية سنة 2002.', 'An imagined garden on the site where the Bibliotheca opened in 2002.', [866, -975], [330, 208, 22, 4], [735, -1040], [881, -979]],
  14: ['خليج ستانلي', 'Stanley Bay', 'كبائن خشبية حول الخليج، قبل بناء الكوبري بعقود.', 'Timber beach cabins round the bay, decades before the bridge.', [4660, -3850], [270, 330, 20, 0], [4600, -3725], [4690, -3740]],
  15: ['سان ستيفانو', 'San Stefano', 'فندق بحري متخيل في موقع الفندق والكازينو القديم.', 'An imagined seaside hotel, where the old hotel and casino stood.', [6330, -5030], [270, 160, 18, 6], [6180, -5010], [6348, -5045]] };
