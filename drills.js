/* Skill drills: short practice sets that target one skill or question type each.
   Reading and Listening drills are scored but do not produce a band; Writing drills are Task 1 only. */
const DRILLS=[
{id:"dr1",drill:true,title:"Reading drill: Diagram labelling and short answers · The Windcatcher",focus:["diagram","short"],minutes:20,passages:[
{title:"The Windcatcher: Ancient Air Conditioning",intro:"You should spend about 20 minutes on Questions 1–10, which are based on the reading passage below.",paragraphs:[
["A","For centuries, people living in the hot, dry regions of the Middle East kept their homes cool without electricity. One of their most effective inventions was the windcatcher, known in Arabic as the malqaf or barjeel. Windcatchers can still be seen in historic districts such as Al Fahidi in Dubai and in the old city of Yazd in Iran, where some towers rise more than 30 metres above the rooftops."],
["B","A windcatcher is a tall tower, usually square, built on the roof of a house. Near the top, each side of the tower has vertical openings, and inside, walls called partitions divide the shaft into several channels. Because the tower is open on several sides, it can catch wind blowing from any direction. The top of the tower is covered with a flat roof that protects the shaft from sun and rain."],
["C","The tower works in two ways. When the wind blows, air enters the openings on the side facing the wind and is pushed down the shaft into the room below, while warm air inside the house escapes through the openings on the sheltered side. Even when there is no wind, the tower acts like a chimney: air heated during the day rises and leaves through the top, drawing cooler air in through the windows and doors."],
["D","Builders found ingenious ways to improve the effect. In some houses, the air was led over a pool of water or a clay jar at the base of the tower, so that evaporation cooled it further before it reached the living space. In others, the shaft was connected to an underground channel called a qanat, which carried water from distant mountains; air passing over the cool water could be several degrees colder than the outside air. Thick walls of mud brick, which absorb heat slowly, also helped to keep temperatures stable."],
["E","Traditional windcatchers have limitations. They work poorly in humid climates, where evaporation is less effective, and they let dust and insects into the house unless the openings are covered with screens. Nevertheless, architects are increasingly interested in the principle. Modern versions made of metal or plastic are fitted to schools and offices in Europe and the Gulf, where they reduce energy use by providing fresh air without fans. Some designs include sensors that open and close dampers automatically."]],
groups:[
{type:"diagram",instruction:"Questions 1–6: Label the diagram below. Choose NO MORE THAN TWO WORDS from the passage for each answer.",title:"A traditional windcatcher",
 svg:`<svg viewBox="0 0 320 250" xmlns="http://www.w3.org/2000/svg" font-family="Source Sans 3,sans-serif" font-size="11"><rect x="20" y="150" width="200" height="70" fill="#e3c9a0" stroke="#7a6a50"/><text x="40" y="200" fill="#333">Living room</text><rect x="110" y="20" width="60" height="130" fill="#d9bd8f" stroke="#7a6a50"/><rect x="104" y="14" width="72" height="10" fill="#8a7a60"/><rect x="116" y="32" width="10" height="34" fill="#fff" stroke="#7a6a50"/><rect x="135" y="32" width="10" height="34" fill="#fff" stroke="#7a6a50"/><rect x="154" y="32" width="10" height="34" fill="#fff" stroke="#7a6a50"/><line x1="140" y1="70" x2="140" y2="148" stroke="#7a6a50" stroke-dasharray="4 3"/><path d="M40 45 L100 50" stroke="#1f6fb5" stroke-width="2" marker-end="url(#ar)"/><path d="M180 60 L235 65" stroke="#c8102e" stroke-width="2" marker-end="url(#ar)"/><ellipse cx="140" cy="205" rx="26" ry="9" fill="#a8d2f0" stroke="#4a7aa0"/><rect x="20" y="226" width="290" height="14" fill="#a8d2f0" stroke="#4a7aa0"/><text x="150" y="236" fill="#234">water from mountains</text><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="currentColor"/></marker></defs><text x="28" y="40" fill="#1f6fb5">wind</text>
 <g font-weight="700" fill="#c8102e"><circle cx="200" cy="18" r="10" fill="#fff" stroke="#c8102e"/><text x="200" y="22" text-anchor="middle">§1</text><line x1="190" y1="18" x2="176" y2="18" stroke="#c8102e"/>
 <circle cx="80" cy="85" r="10" fill="#fff" stroke="#c8102e"/><text x="80" y="89" text-anchor="middle">§2</text><line x1="90" y1="80" x2="116" y2="55" stroke="#c8102e"/>
 <circle cx="205" cy="105" r="10" fill="#fff" stroke="#c8102e"/><text x="205" y="109" text-anchor="middle">§3</text><line x1="195" y1="105" x2="141" y2="100" stroke="#c8102e"/>
 <circle cx="262" cy="55" r="10" fill="#fff" stroke="#c8102e"/><text x="262" y="59" text-anchor="middle">§4</text>
 <circle cx="200" cy="190" r="10" fill="#fff" stroke="#c8102e"/><text x="200" y="194" text-anchor="middle">§5</text><line x1="190" y1="193" x2="166" y2="203" stroke="#c8102e"/>
 <circle cx="290" cy="215" r="10" fill="#fff" stroke="#c8102e"/><text x="290" y="219" text-anchor="middle">§6</text></g></svg>`,
 parts:["a __ protects the shaft from sun and rain","vertical __ on each side catch the wind","inside, __ divide the shaft into channels","warm air leaves on the __ side","air is cooled over a pool of water or a clay __","an underground water channel called a __"],
 a:[["flat roof","roof"],["openings"],["partitions"],["sheltered"],["jar"],["qanat"]]},
{type:"short",instruction:"Questions 7–10: Answer the questions below. Choose NO MORE THAN THREE WORDS from the passage for each answer.",items:[
{q:"In which city is the historic district of Al Fahidi?",a:["dubai"]},
{q:"What does the tower act like when there is no wind?",a:["chimney","a chimney"]},
{q:"What material were the thick walls made of?",a:["mud brick"]},
{q:"What do sensors on some modern windcatchers open and close?",a:["dampers"]}]}
]}]},

{id:"dr2",drill:true,title:"Reading drill: Matching features and sentence endings · Pioneers of Flight",focus:["matchinfo"],minutes:20,passages:[
{title:"Pioneers of Human Flight",intro:"You should spend about 20 minutes on Questions 1–10, which are based on the reading passage below.",paragraphs:[
["A","People have dreamed of flying for thousands of years, but the path to powered flight involved many individuals, each solving part of the problem. One of the earliest recorded attempts was made in the ninth century by Abbas ibn Firnas, a scholar in Córdoba, in what is now Spain. According to later accounts, he covered himself in feathers attached to a wooden frame and glided for a short distance before landing heavily; he is said to have admitted afterwards that he had forgotten to design a tail."],
["B","The scientific foundations of flight were laid by the English engineer George Cayley in the early nineteenth century. Cayley was the first to identify the four forces acting on an aircraft, namely lift, weight, thrust and drag, and he realised that a fixed wing for lift should be separate from the system that pushes the machine forward. In 1853 one of his gliders carried a passenger, reportedly his coachman, across a small valley."],
["C","In Germany in the 1890s, Otto Lilienthal made more than 2,000 flights in gliders of his own design, launching himself from a hill he had built near Berlin. He recorded his results carefully, and photographs of his flights were published around the world, inspiring other experimenters. Lilienthal controlled his gliders by shifting the weight of his body, a method that proved dangerous; he died in 1896 after his glider stalled and fell."],
["D","Wilbur and Orville Wright, two bicycle makers from Ohio, studied Lilienthal's work but concluded that body movement could not control a larger aircraft. Their key innovation was a system that twisted the wingtips, allowing the pilot to roll the aircraft and turn. They also built their own wind tunnel to test wing shapes, finding that earlier published data were inaccurate. On 17 December 1903, their powered aircraft flew for 12 seconds, the first controlled, sustained flight of a heavier-than-air machine."],
["E","In Europe, news of the Wrights' achievement was at first met with doubt, partly because the brothers were secretive and rarely flew in public. In 1906 the Brazilian Alberto Santos-Dumont flew a powered aircraft in Paris in front of a large crowd and official observers, and many Europeans regarded him as the true pioneer. Santos-Dumont did not patent his later designs, choosing instead to publish the plans so that anyone could build them."],
["F","Historians now emphasise that powered flight was a collective achievement. Each pioneer built on the ideas, and sometimes the mistakes, of those who came before, and the rapid progress after 1903 owed as much to the sharing of information as to individual genius."]],
groups:[
{type:"matchinfo",instruction:"Questions 1–5: Look at the following statements and the list of people below. Match each statement with the correct person, A–E.",letters:["A","B","C","D","E"],list:["A Abbas ibn Firnas","B George Cayley","C Otto Lilienthal","D the Wright brothers","E Alberto Santos-Dumont"],items:[
{q:"built a testing device and found that earlier measurements were wrong",a:"D"},
{q:"was the first to describe the forces acting on a flying machine",a:"B"},
{q:"made his designs freely available to others",a:"E"},
{q:"controlled flight by moving his body",a:"C"},
{q:"reportedly forgot an important part of his design",a:"A"}]},
{type:"matchinfo",instruction:"Questions 6–10: Complete each sentence with the correct ending, A–G, from the list below.",letters:["A","B","C","D","E","F","G"],list:["A made some Europeans doubt their achievement.","B inspired other experimenters around the world.","C see powered flight as a shared achievement.","D allowed the pilot to roll and turn the aircraft.","E carried a passenger across a small valley.","F was the first aircraft to cross the sea.","G was rejected by the official observers."],items:[
{q:"Lilienthal's published photographs",a:"B"},
{q:"The Wright brothers' wing-twisting system",a:"D"},
{q:"The Wright brothers' secrecy",a:"A"},
{q:"Cayley's glider of 1853",a:"E"},
{q:"Historians today",a:"C"}]}
]}]},

{id:"dr3",drill:true,title:"Reading drill: Table and flow-chart completion · How Paper Is Made",focus:["table","flow"],minutes:20,passages:[
{title:"From Rags to Wood: How Paper Is Made",intro:"You should spend about 20 minutes on Questions 1–10, which are based on the reading passage below.",paragraphs:[
["A","Paper was invented in China around 2,000 years ago. Its invention is traditionally credited to an official named Cai Lun, who made sheets from tree bark, hemp and old fishing nets. The technique spread along trade routes to Samarkand in the eighth century and later to Baghdad, which became a major centre of paper production and helped spread learning across the Islamic world. Paper reached Europe through Spain in the twelfth century, and for centuries European paper was made from cotton and linen rags."],
["B","Demand grew rapidly after the invention of printing, and rags became scarce. In the 1840s, inventors in Germany and Canada developed methods of making paper from wood, which was abundant and cheap. Today about 90 per cent of paper is made from wood fibre, although recycled paper provides an increasing share."],
["C","Modern papermaking begins when logs are delivered to the mill and their bark is removed in large rotating drums. The wood is then cut into small chips. To separate the fibres, the chips are either ground mechanically or cooked with chemicals in large pressure vessels; the chemical method produces stronger paper because it removes lignin, the natural glue that holds wood fibres together. The resulting pulp is washed and, if white paper is required, bleached."],
["D","The pulp, which is more than 99 per cent water at this stage, is sprayed onto a moving mesh screen. As the water drains away, the fibres bond to form a continuous sheet. The sheet passes between heavy rollers, which press out more water, and then over a series of heated cylinders that dry it. Finally, the paper is wound onto huge reels, which are cut to size for customers."]],
groups:[
{type:"table",instruction:"Questions 1–5: Complete the table below. Choose ONE WORD ONLY from the passage for each answer.",head:["When","Where","Development"],rows:[
["about 2,000 years ago","China","Cai Lun made sheets from bark, hemp and old fishing __"],
["8th century","__","the technique spread along trade routes"],
["later","Baghdad","became a major centre of paper __"],
["12th century","Europe, via __","paper made from cotton and linen rags"],
["1840s","Germany and Canada","methods of making paper from __ were developed"]],a:[["nets"],["samarkand"],["production"],["spain"],["wood"]]},
{type:"flow",instruction:"Questions 6–10: Complete the flow-chart below. Choose ONE WORD ONLY from the passage for each answer.",title:"Modern papermaking",steps:[
"Bark is removed from logs in large rotating __",
"The wood is cut into small __",
"Fibres are separated by grinding, or by cooking with chemicals, which removes __",
"Pulp is sprayed onto a moving mesh __ and the water drains away",
"The sheet is pressed by rollers and dried over heated __",
"The paper is wound onto reels and cut to size"],a:[["drums"],["chips"],["lignin"],["screen"],["cylinders"]]}
]}]},

{id:"dl1",drill:true,listening:true,title:"Listening drill: Map labelling · Al Noor Heritage Village",focus:["matchinfo","mcq"],minutes:12,passages:[
{title:"A guided visit to a heritage village",intro:"You will hear a guide talking to visitors at a heritage village.",
script:[
{s:"Guide",t:"Welcome to Al Noor Heritage Village. Before we start walking, let me explain the layout using the map on your leaflet. We're standing at the visitor centre, which is at the bottom of the map, next to the car park."},
{s:"Guide",t:"The village is free to enter, but tickets for the falcon displays cost fifteen riyals, or ten for children."},
{s:"Guide",t:"The main path runs straight north from here to the old fort at the top of the map. Halfway along the path, on the left, you'll see the pottery workshop, where you can try making a bowl yourself."},
{s:"Guide",t:"Opposite the pottery workshop, on the right of the path, is the date palm garden. It's the oldest part of the village, and some of the trees are over eighty years old."},
{s:"Guide",t:"The old well is right in the middle of the main path, between the pottery workshop and the date palm garden."},
{s:"Guide",t:"If you turn left just before the fort, a narrow path leads to the weaving house, in the top left-hand corner. Many visitors miss it, but it's well worth a visit."},
{s:"Guide",t:"The falcon centre is in the top right-hand corner, beside the fort, and there are flying displays at eleven and at three. Finally, the traditional coffee house is next to the visitor centre, on the right as you face the fort."}],
groups:[
{type:"matchinfo",instruction:"Questions 1–6: Label the map below. Write the correct letter, A–H, next to each place.",letters:["A","B","C","D","E","F","G","H"],map:{title:"Al Noor Heritage Village",items:[{x:140,y:35,w:20,h:160,k:"r"},{x:20,y:42,w:120,h:10,k:"r"},{x:110,y:3,w:80,h:30,k:"b",t:"Old fort"},{x:105,y:195,w:90,h:25,k:"b",t:"Visitor centre"}],marks:[{x:62,y:95,w:70,h:40,l:"A"},{x:168,y:95,w:70,h:40,l:"B"},{x:8,y:58,w:80,h:32,l:"C"},{x:205,y:190,w:85,h:28,l:"D"},{x:205,y:5,w:85,h:35,l:"E"},{x:136,y:100,w:28,h:30,l:"F"},{x:8,y:150,w:80,h:35,l:"G"},{x:205,y:140,w:85,h:35,l:"H"}]},items:[
{q:"Pottery workshop",a:"A"},{q:"Date palm garden",a:"B"},{q:"Old well",a:"F"},{q:"Weaving house",a:"C"},{q:"Falcon centre",a:"E"},{q:"Coffee house",a:"D"}]},
{type:"mcq",instruction:"Questions 7–10: Choose the correct letter, A, B, C or D.",items:[
{q:"How much does an adult ticket for the falcon display cost?",options:["It is free.","10 riyals","15 riyals","20 riyals"],a:2},
{q:"What is special about the date palm garden?",options:["It is the oldest part of the village.","It has a restaurant.","It was planted last year.","It is closed in summer."],a:0},
{q:"What does the guide say about the weaving house?",options:["It is closed for repairs.","Many visitors miss it.","It sells carpets.","It is next to the car park."],a:1},
{q:"When are the falcon flying displays?",options:["at ten and two","at eleven and three","every hour","only at weekends"],a:1}]}
]}]},

{id:"dl2",drill:true,listening:true,title:"Listening drill: Diagram labelling and short answers · Solar Water Heater",focus:["diagram","short"],minutes:12,passages:[
{title:"How a solar water heater works",intro:"You will hear part of a lecture about solar water heaters.",
script:[
{s:"Lecturer",t:"Today I'll explain how a typical solar water heater works, the kind you see on many rooftops in sunny countries. Look at the diagram. On the roof is the collector, a flat panel facing the sun. Inside it is a black metal plate, because black absorbs the most heat, and running across the plate are narrow copper pipes containing water."},
{s:"Lecturer",t:"The collector is covered with a sheet of glass, which lets sunlight in but stops heat escaping, just like a greenhouse."},
{s:"Lecturer",t:"As the water in the pipes heats up, it becomes lighter and rises naturally into the storage tank, which is placed above the collector. This movement is called the thermosiphon effect, and it means that no pump is needed."},
{s:"Lecturer",t:"The tank is wrapped in a thick layer of insulation, so the water stays hot overnight. Cold water from the mains enters at the bottom of the tank, and hot water is drawn off from the top for use in the house."},
{s:"Lecturer",t:"In cloudy weather, an electric element inside the tank can heat the water instead. A typical system can provide about seventy per cent of a family's hot water, and in sunny regions it pays for itself within five to seven years."}],
groups:[
{type:"diagram",instruction:"Questions 1–5: Label the diagram below. Write ONE WORD ONLY for each answer.",title:"A solar water heater",
 svg:`<svg viewBox="0 0 320 230" xmlns="http://www.w3.org/2000/svg" font-family="Source Sans 3,sans-serif" font-size="11"><polygon points="30,190 170,110 190,135 50,215" fill="#2b2b2b" stroke="#555"/><polygon points="30,190 170,110 172,106 28,186" fill="#bfe3f5" opacity=".8"/><line x1="60" y1="185" x2="170" y2="122" stroke="#c87533" stroke-width="3"/><line x1="70" y1="196" x2="180" y2="133" stroke="#c87533" stroke-width="3"/><rect x="200" y="40" width="100" height="60" rx="28" fill="#e9e3d6" stroke="#7a6a50" stroke-width="6"/><line x1="180" y1="125" x2="215" y2="92" stroke="#c8102e" stroke-width="3"/><line x1="285" y1="100" x2="285" y2="200" stroke="#1f6fb5" stroke-width="3"/><text x="230" y="215" fill="#1f6fb5">cold water in</text><text x="235" y="30">hot water to house</text><line x1="250" y1="40" x2="250" y2="32" stroke="#c8102e" stroke-width="3"/>
 <g font-weight="700" fill="#c8102e"><circle cx="40" cy="150" r="10" fill="#fff" stroke="#c8102e"/><text x="40" y="154" text-anchor="middle">§1</text><line x1="48" y1="156" x2="70" y2="168" stroke="#c8102e"/>
 <circle cx="95" cy="225" r="0"/><circle cx="110" cy="215" r="10" fill="#fff" stroke="#c8102e"/><text x="110" y="219" text-anchor="middle">§2</text><line x1="110" y1="205" x2="110" y2="185" stroke="#c8102e"/>
 <circle cx="150" cy="80" r="10" fill="#fff" stroke="#c8102e"/><text x="150" y="84" text-anchor="middle">§3</text><line x1="150" y1="90" x2="150" y2="125" stroke="#c8102e"/>
 <circle cx="190" cy="20" r="10" fill="#fff" stroke="#c8102e"/><text x="190" y="24" text-anchor="middle">§4</text><line x1="196" y1="28" x2="205" y2="45" stroke="#c8102e"/>
 <circle cx="305" cy="160" r="10" fill="#fff" stroke="#c8102e"/><text x="305" y="164" text-anchor="middle">§5</text></g></svg>`,
 parts:["a sheet of __ covers the collector","a black metal __ absorbs heat","narrow __ pipes carry the water","the storage tank is wrapped in __","cold water from the __ enters at the bottom"],
 a:[["glass"],["plate"],["copper"],["insulation"],["mains"]]},
{type:"short",instruction:"Questions 6–10: Answer the questions below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",items:[
{q:"What does the black plate absorb?",a:["heat","the most heat"]},
{q:"What is the natural upward movement of the heated water called?",a:["thermosiphon effect","the thermosiphon effect","thermosiphon"]},
{q:"Which piece of equipment is NOT needed because of this movement?",a:["pump","a pump"]},
{q:"What heats the water in cloudy weather?",a:["electric element","an electric element"]},
{q:"What percentage of a family's hot water can a typical system provide?",a:["70","seventy","70 per cent","seventy per cent"]}]}
]}]},

{id:"dl3",drill:true,listening:true,title:"Listening drill: Table and flow-chart completion · Joining the Sports Centre",focus:["table","flow"],minutes:12,passages:[
{title:"Joining the university sports centre",intro:"You will hear a student asking about membership at a university sports centre.",
script:[
{s:"Staff",t:"Hello, welcome to the sports centre. Are you interested in membership?"},
{s:"Student",t:"Yes, but I'm not sure which option to choose."},
{s:"Staff",t:"We have three options. Basic membership costs £120 a year and includes the gym and the swimming pool. Plus membership is £180 and adds all the fitness classes. And Premium is £250, which also includes the squash courts and a free locker."},
{s:"Student",t:"Are there any cheaper off-peak options?"},
{s:"Staff",t:"Yes. Basic off-peak is just £80, but you can only come before 4 pm on weekdays."},
{s:"Student",t:"I think Plus is best for me. How do I register?"},
{s:"Staff",t:"First, fill in the online form on the university website. Then you'll get an email with a link to book an induction session. The induction takes about forty-five minutes: a trainer shows you how to use the equipment safely and gives you a fitness check. After that, bring your student card to reception so we can take your photo for your membership card. Finally, you can download the app to book classes."}],
groups:[
{type:"table",instruction:"Questions 1–5: Complete the table below. Write ONE WORD AND/OR A NUMBER for each answer.",head:["Membership","Price per year","Includes"],rows:[
["Basic","£__","gym and swimming pool"],
["Basic off-peak","£80","use only before __ pm on weekdays"],
["Plus","£180","gym, pool and all fitness __"],
["Premium","£__","everything in Plus, squash courts and a free __"]],a:[["120"],["4","four"],["classes"],["250"],["locker"]]},
{type:"flow",instruction:"Questions 6–10: Complete the flow-chart below. Write ONE WORD AND/OR A NUMBER for each answer.",title:"How to register",steps:[
"Fill in the online __ on the university website",
"Receive an __ with a link to book an induction",
"Induction (about __ minutes): equipment safety and a fitness __",
"Take your student card to reception for a __ for your membership card",
"Download the app to book classes"],a:[["form"],["email"],["45","forty-five"],["check"],["photo"]]}
]}]}
];

const WDRILLS=[
{title:"Writing drill: Pie charts · Campus energy",
 t1:{prompt:"The pie charts below show the sources of energy used by a university campus in 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  chart:{type:"pie",title:"Campus energy sources (%)",unit:"Percentage of total energy",labels:["Electricity grid","Natural gas","Solar","Other"],series:[{name:"2015",values:[55,35,4,6]},{name:"2025",values:[38,22,32,8]}]}},
 m1:"Introduction: paraphrase. Overview: the grid remained the largest source but its share fell, while solar grew from a tiny share to almost a third. Body 1: grid 55% to 38%; gas 35% to 22%. Body 2: solar 4% to 32%; other 6% to 8%."},
{title:"Writing drill: Pie charts · How students spend a weekday",
 t1:{prompt:"The pie charts below show how first-year and final-year students at one university spend a typical weekday. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  chart:{type:"pie",title:"How students spend a weekday (% of 24 hours)",unit:"Percentage of the day",labels:["Sleep","Independent study","Classes","Leisure","Other"],series:[{name:"First-year",values:[33,15,20,22,10]},{name:"Final-year",values:[30,28,14,16,12]}]}},
 m1:"Introduction: paraphrase. Overview: sleep took the largest share for both groups, but final-year students spent much more time on independent study and less on classes and leisure. Body 1: sleep 33% vs 30%; study 15% vs 28%. Body 2: classes 20% vs 14%; leisure 22% vs 16%; other 10% vs 12%."},
{title:"Writing drill: Table · City rents",
 t1:{prompt:"The table below shows the average monthly rent for a one-bedroom flat in five cities in 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  chart:{type:"table",title:"Average monthly rent, one-bedroom flat (US dollars)",unit:"US dollars per month",labels:["2015","2025"],series:[{name:"City A",values:[1800,2600]},{name:"City B",values:[1200,1250]},{name:"City C",values:[650,1100]},{name:"City D",values:[900,850]},{name:"City E",values:[400,700]}]}},
 m1:"Introduction: paraphrase. Overview: City A was the most expensive in both years; rents rose in most cities, sharply in C and E, while D fell slightly. Body 1: A rose by 800 dollars to 2,600; B almost unchanged. Body 2: C rose by about 70%; E by 75%; D fell from 900 to 850."},
{title:"Writing drill: Process · Desalination",
 t1:{prompt:"The diagram below shows how drinking water is produced from seawater by reverse osmosis. Summarise the information by selecting and reporting the main features.",
  chart:{type:"process",title:"Producing drinking water by reverse osmosis",unit:"",steps:["Seawater is pumped in through an intake pipe offshore","Sand and large particles are removed by filters","High-pressure pumps force the water through membranes","Salt and impurities are left behind as concentrated brine","The brine is returned to the sea through an outfall pipe","Minerals are added to the fresh water to improve taste","The water is stored in tanks and piped to homes"],keys:["intake","filter","pump","membrane","brine","mineral","stor"]}},
 m1:"Introduction: say the diagram shows how seawater is turned into drinking water by reverse osmosis. Overview: a seven-stage process from intake to distribution, producing fresh water and a waste product, brine. Body 1: intake, filtering, high-pressure pumping through membranes. Body 2: brine returned to the sea; minerals added; storage and distribution. Use the passive."},
{title:"Writing drill: Maps · Campus development",
 t1:{prompt:"The maps below show a university campus now and the plans for its development. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  chart:{type:"map",title:"University campus: now and planned",keys:["library","car park","sports","lecture","student","garden","bus","accommodation"],
   maps:[{name:"Now",items:[{x:0,y:100,w:300,h:16,k:"r",t:"Main road"},{x:10,y:10,w:120,h:80,k:"b",t:"Library"},{x:150,y:10,w:140,h:80,k:"r",t:"Car park"},{x:10,y:125,w:120,h:85,k:"b",t:"Lecture halls"},{x:150,y:125,w:140,h:85,k:"g",t:"Sports field"}]},
         {name:"Planned",items:[{x:0,y:100,w:300,h:16,k:"r",t:"Main road"},{x:10,y:10,w:120,h:80,k:"b",t:"Library (extended)"},{x:150,y:10,w:70,h:80,k:"b",t:"Student centre"},{x:225,y:10,w:65,h:80,k:"b",t:"Accommodation"},{x:10,y:125,w:120,h:85,k:"b",t:"Lecture halls"},{x:150,y:125,w:65,h:85,k:"b",t:"Sports hall"},{x:220,y:125,w:70,h:85,k:"g",t:"Garden"},{x:120,y:92,w:60,h:8,k:"s",t:"Bus stop"}]}]}},
 m1:"Introduction: say the maps show the campus now and the planned changes. Overview: the campus will become more developed, with the car park and sports field replaced by buildings, while the lecture halls and main road stay the same. Body 1: the car park will be replaced by a student centre and accommodation; the library will be extended. Body 2: the sports field will become a sports hall and a garden; a bus stop will be added beside the main road."}
];
