/* New lessons for the added question types, model sentences for listen-and-repeat practice,
   and a three-question "Check your understanding" quiz for every lesson. */
(()=>{
const add=(after,l)=>{const i=LESSONS.findIndex(x=>x.id===after);LESSONS.splice(i+1,0,l)};
add("r-sum",{id:"r-tbl",skill:"r",title:"Table, flow-chart and diagram completion",
 tests:"Completing a table, a flow-chart or the labels of a diagram with words from the passage. These usually cover one section of the text, often a process or a set of facts.",
 steps:["Read the title, headings and labels first: they tell you which part of the passage to look in.","For tables, read across rows and down columns to understand the categories; for flow-charts, follow the arrows; for diagrams, identify the parts already labelled.","Predict the type of word for each gap (noun, number, verb).","Answers usually follow the order of the passage, but in tables check the column order.","Copy words exactly, within the word limit, and check that each completed box makes sense."],
 example:"<b>Flow-chart step:</b> “The sheet is pressed by rollers and dried over heated ______.”<br><b>Passage:</b> “…then over a series of heated <u>cylinders</u> that dry it.” → <b>cylinders</b>",
 mistakes:["Looking for the answer in the whole passage instead of the section the chart covers.","Changing the word form to fit the box.","Ignoring the labels already on the diagram, which locate the answer."],
 link:{kind:"r",types:["table","flow","diagram"]}});
add("r-tbl",{id:"r-short",skill:"r",title:"Short-answer questions",
 tests:"Answering direct questions (What…? Which…? How many…?) with words taken from the passage, within a word limit.",
 steps:["Underline the question word: What, Which, Where, When, How many. It tells you the type of answer.","Underline keywords and scan for their paraphrases; questions follow passage order.","Answer with the minimum words needed. You do not need a full sentence.","Check the word limit; a number counts as a number, not a word.","Copy spelling exactly from the passage."],
 example:"<b>Question:</b> What did Gandhi and his followers make salt from? (NO MORE THAN TWO WORDS)<br><b>Passage:</b> “…to make salt from <u>seawater</u>…” → <b>seawater</b>",
 mistakes:["Writing a full sentence that goes over the word limit.","Answering a different question word (a place for a “when” question).","Adding words that are not in the passage."],
 link:{kind:"r",type:"short"}});
add("l-map",{id:"l-tbl",skill:"l",title:"Table, flow-chart and short-answer questions",
 tests:"Completing tables and flow-charts, and answering short questions, while listening. These appear in every section, often in Section 4 lectures.",
 steps:["Before the recording, read the table headings or flow-chart stages to understand the structure.","Tables are usually completed row by row, left to right, in the order you hear them.","Predict each answer type: number, price, noun, verb.","For short-answer questions, note the question word and the word limit.","Keep your place by following the headings; if you miss one, move to the next row."],
 example:"<b>Table row:</b> Premium | £______ | everything in Plus, squash courts and a free ______<br>You hear: “Premium is £250, which also includes the squash courts and a free locker.” → <b>250</b>, <b>locker</b>",
 mistakes:["Reading the table in the wrong direction and losing your place.","Writing the price of a different option (Basic or Plus).","Writing more words than allowed."],
 link:{kind:"l",types:["table","flow","short"]}});
const lm=LESSONS.find(l=>l.id==="l-map");lm.title="Map, plan and diagram labelling";lm.link={kind:"l",map:true,types:["diagram"]};
lm.tests="Following directions and description to label a map, a building plan or a diagram of a machine.";
LESSONS.find(l=>l.id==="r-sum").title="Summary completion";

/* model sentences for listen-and-repeat practice */
const SH={
 "s-p":["I really enjoyed it, because it was the first time I'd travelled abroad.","Photography is a hobby that I've had since I was a teenager.","In my opinion, public transport should be cheaper, especially for students.","What I find most interesting about my job is the variety of people I meet.","If I had more free time, I'd definitely learn to play the piano.","Technology has changed the way we communicate, for better and for worse."],
 "s-fc":["Well, actually, I'd say I prefer working from home, mainly because I save two hours of commuting.","The thing is, though, I sometimes miss chatting with my colleagues.","Another point is that it's much easier to concentrate without interruptions."],
 "s-p1":["Yes, I do, especially at weekends when I have more time to cook properly.","I usually make traditional dishes that my mother taught me."],
 "s-p2":["I'd like to talk about a teacher who had a huge influence on me at secondary school.","What I remember most is how patient he was with students who found maths difficult."],
 "s-p3":["I think it will change many jobs rather than simply replace them.","On the other hand, some people would argue that young workers will need completely new skills."],
 "s-lr":["My job is quite demanding: I often work to tight deadlines and juggle several projects at once.","Travelling broadens your horizons and helps you see things from a different perspective."],
 "s-gra":["I've been learning English for about six years, and I'm still improving.","If I'd started earlier, I think I'd be more fluent now."]};
Object.entries(SH).forEach(([id,a])=>{const l=LESSONS.find(x=>x.id===id);if(l)l.shadow=a});
})();

const QUIZ={
"r-time":[{q:"How long should you spend on Reading Passage 1?",o:["About 10 minutes","About 17 minutes","About 30 minutes"],a:1,why:"With 60 minutes for three passages that get harder, about 17 minutes on Passage 1 leaves more time for Passage 3."},
 {q:"What should you do first with a new passage?",o:["Read every word carefully","Skim the title and first sentences of paragraphs","Start answering the last questions"],a:1,why:"Skimming for 1–2 minutes gives you a map of the passage, so scanning later is faster."},
 {q:"Which keywords are easiest to scan for?",o:["Common verbs","Names, numbers and dates","Linking words"],a:1,why:"Names, numbers and dates are rarely paraphrased, so they help you find the right place quickly."}],
"r-para":[{q:"The question says “increased dramatically”. Which passage phrase most likely matches?",o:["rose sharply","stayed level","fell slightly"],a:0,why:"“Rose sharply” is a paraphrase of “increased dramatically”."},
 {q:"What is the “word-matching trap”?",o:["Choosing an answer only because it repeats words from the passage","Using synonyms in your answer","Reading the questions first"],a:0,why:"Options that repeat the passage's words are often distractors with a different meaning."},
 {q:"“Not uncommon” means…",o:["very rare","fairly common","impossible"],a:1,why:"A double negative: “not uncommon” = fairly common."}],
"r-tfng":[{q:"The passage does not mention the topic of the statement at all. The answer is…",o:["FALSE","NOT GIVEN","TRUE"],a:1,why:"If the passage gives no information, you cannot know: NOT GIVEN."},
 {q:"Passage: “Most experiments took place in laboratories.” Statement: “All experiments took place in laboratories.”",o:["TRUE","FALSE","NOT GIVEN"],a:1,why:"“All” contradicts “most”, so the statement is FALSE."},
 {q:"Should you use your own knowledge of the topic?",o:["Yes, if you are sure","No, only the passage counts","Only for NOT GIVEN answers"],a:1,why:"Answers depend only on what the passage says."}],
"r-ynng":[{q:"Yes/No/Not Given questions are about…",o:["facts in the passage","the writer's views or claims","the title of the passage"],a:1,why:"They test whether a statement agrees with the writer's opinions or claims."},
 {q:"The passage says “Critics argue that the plan is too expensive.” Is this the writer's view?",o:["Yes, always","Not necessarily; the writer is reporting others","Only if the writer is a critic"],a:1,why:"Reported views are not automatically the writer's own."},
 {q:"Which words often signal the writer's opinion?",o:["surprisingly, unfortunately, should","first, second, third","in 1990, in 2000"],a:0,why:"Evaluative words show the writer's attitude."}],
"r-head":[{q:"A heading should match…",o:["one interesting detail","the main idea of the whole paragraph","the first word of the paragraph"],a:1,why:"Headings summarise the main idea, not a detail."},
 {q:"Are there usually more headings than paragraphs?",o:["Yes","No, always the same number","Only in Passage 3"],a:0,why:"Extra headings act as distractors."},
 {q:"Do headings follow paragraph order?",o:["Yes","No","Only the first one"],a:1,why:"The list is not in paragraph order, so use elimination."}],
"r-info":[{q:"Do “which paragraph contains…” answers follow passage order?",o:["Yes","No"],a:1,why:"They can appear anywhere, which is why they are best done last."},
 {q:"Can the same paragraph be the answer to more than one question?",o:["Never","Yes, if the instructions say you may use a letter more than once","Only for paragraph A"],a:1,why:"Check the instructions: “You may use any letter more than once.”"},
 {q:"“A comparison between locusts and humans” – what should you scan for?",o:["the word “comparison”","information comparing the two, e.g. “as much food as 35,000 people”","the word “humans” only"],a:1,why:"Look for the type of information, not the instruction words."}],
"r-feat":[{q:"In matching features, a person's name may later appear as…",o:["only the full name","a surname, “he” or “she”","a different person's name"],a:1,why:"Track every reference to the person, including pronouns and surnames."},
 {q:"A sentence ending must…",o:["only be grammatically correct","be grammatically correct and match the passage","be the longest option"],a:1,why:"Many endings fit grammatically; only one matches the passage."},
 {q:"Can one person match several statements?",o:["Yes, if allowed by the instructions","No, never"],a:0,why:"Instructions often say “You may use any letter more than once”."}],
"r-mcq":[{q:"“Why does the writer mention X?” asks about…",o:["a detail","the purpose or function of X","the title"],a:1,why:"These questions ask why something is included: an example, a contrast, evidence."},
 {q:"An option is true according to the passage but does not answer the question. It is…",o:["correct","a distractor"],a:1,why:"The answer must be true and answer the question."},
 {q:"What should you read first?",o:["All the options","The question stem","The last paragraph"],a:1,why:"Locate the answer using the stem, then compare the options."}],
"r-comp":[{q:"The instruction says NO MORE THAN TWO WORDS. The correct answer is “blood pressure”. You write “high blood pressure”.",o:["Correct","Wrong – three words"],a:1,why:"Going over the word limit makes the answer wrong."},
 {q:"Can you change the form of a word from the passage (production → produce)?",o:["Yes","No, copy it exactly"],a:1,why:"Answers must be words taken exactly from the passage."},
 {q:"Does spelling count?",o:["Yes","No"],a:0,why:"Misspelled answers are marked wrong."}],
"r-sum":[{q:"What should you read first in summary completion?",o:["The whole summary","Only the first gap","The answer box"],a:0,why:"Reading the whole summary tells you which part of the passage it covers."},
 {q:"The summary uses…",o:["the passage's exact sentences","paraphrases of the passage","new information"],a:1,why:"Summaries paraphrase, so match meaning before choosing the word."},
 {q:"A gap follows “a” and comes before a noun. What does it probably need?",o:["an adjective starting with a consonant sound","a verb","a plural noun"],a:0,why:"Use grammar clues around the gap to predict the word."}],
"r-tbl":[{q:"What helps you find the right section for a flow-chart?",o:["Its title and stage descriptions","The first paragraph only","The longest paragraph"],a:0,why:"Titles and labels tell you which part of the passage the chart covers."},
 {q:"In a table, the answers usually follow…",o:["passage order, row by row","alphabetical order","the order of the questions on the next page"],a:0,why:"Tables usually follow the passage order; check rows and columns."},
 {q:"On a diagram, labels already given are useful because…",o:["they locate nearby answers","they are always the answers","they can be ignored"],a:0,why:"Known labels help you find the part of the text that describes the unlabelled parts."}],
"r-short":[{q:"Question: “In which year…?” What kind of answer is needed?",o:["a place","a number","a name"],a:1,why:"The question word tells you the type of answer."},
 {q:"Do you need to write a full sentence?",o:["Yes","No, just the words that answer the question"],a:1,why:"Write only the answer, within the word limit."},
 {q:"Short-answer questions follow…",o:["passage order","random order"],a:0,why:"Like most question types, they follow the order of the passage."}],
"r-two":[{q:"The question asks for TWO answers. You choose three.",o:["You get two marks","You lose marks","It does not matter"],a:1,why:"Choose exactly the number asked for."},
 {q:"How should you check each option?",o:["Like a True/False question against the passage","By its length","By its position in the list"],a:0,why:"Check each option separately against the passage."},
 {q:"Does the order of your two letters matter?",o:["Yes","No"],a:1,why:"Each correct letter earns a mark in any order."}],
"l-format":[{q:"How many times do you hear each Listening section?",o:["Once","Twice","Three times"],a:0,why:"The recording is played only once."},
 {q:"What should you do during the reading time before each section?",o:["Relax","Read the questions and predict answers","Check your previous answers only"],a:1,why:"Prediction prepares you to recognise the answer."},
 {q:"You missed question 4. What should you do?",o:["Keep trying to remember it","Move on to question 5","Stop listening"],a:1,why:"Move on immediately; guess at the end."}],
"l-form":[{q:"The speaker says “thirty”. Which number is it?",o:["13","30"],a:1,why:"Thirty = 30; thirteen has stress on the second syllable (thir-TEEN)."},
 {q:"The form says “Fee: £___”. You hear “eighty-five pounds”. You write…",o:["£85","85","eighty-five pounds"],a:1,why:"The £ sign is already printed; write the number only."},
 {q:"“Half past six” is written as…",o:["6.30","6.50","5.30"],a:0,why:"Half past six = 6.30."}],
"l-dist":[{q:"“It's on Tuesday. Sorry, no, Thursday.” The answer is…",o:["Tuesday","Thursday"],a:1,why:"The correction after “sorry, no” gives the answer."},
 {q:"“It used to be £10, but it's now £15.” The current price is…",o:["£10","£15"],a:1,why:"“Used to be” introduces old information; “now” gives the answer."},
 {q:"Which word often introduces the real answer?",o:["actually","hello","please"],a:0,why:"Actually, but, sorry and I mean often signal a correction."}],
"l-mcq":[{q:"In Listening multiple choice, the speakers usually…",o:["mention only the correct option","mention several options","say the letter of the answer"],a:1,why:"Distractors are often mentioned, then rejected."},
 {q:"When should you choose your answer?",o:["As soon as you hear an option","After the speaker finishes the point"],a:1,why:"Wait: the speaker may reject what they said first."},
 {q:"Before listening, you should…",o:["read the stem and underline differences between options","close your eyes","write all four options again"],a:0,why:"Knowing how the options differ helps you listen for the key detail."}],
"l-map":[{q:"What should you find first on a map?",o:["The starting point","The smallest building","The legend colours"],a:0,why:"Speakers describe routes from a starting point such as an entrance."},
 {q:"“Opposite the shop” means…",o:["next to the shop","across from the shop","behind the shop"],a:1,why:"Opposite = across a road or path from something."},
 {q:"Places on a map are usually described…",o:["in question order","randomly"],a:0,why:"The questions follow the order of the description."}],
"l-tbl":[{q:"A table in Listening is usually completed…",o:["row by row as you hear it","column by column","in random order"],a:0,why:"Follow the rows in order and use the headings to keep your place."},
 {q:"You hear prices for three options. The question asks about “Premium”. You should…",o:["write the first price you hear","listen for the price linked to “Premium”"],a:1,why:"Several prices are distractors; match the price to the right row."},
 {q:"For short-answer questions in Listening, you should note…",o:["the question word and the word limit","only the first word"],a:0,why:"The question word tells you what to listen for; the limit controls your answer."}],
"l-match":[{q:"“Both” in a who-says-what question means…",o:["one speaker mentions it","both speakers clearly agree"],a:1,why:"Choose “both” only when both speakers share the view."},
 {q:"“I'm less convinced” shows…",o:["agreement","disagreement"],a:1,why:"It signals doubt or disagreement."},
 {q:"Can there be more options than questions?",o:["Yes","No"],a:0,why:"Extra options act as distractors."}],
"l-s3":[{q:"In Section 3, the final decision usually comes…",o:["before a suggestion","after an idea has been discussed or rejected"],a:1,why:"Speakers often suggest, reject, then decide."},
 {q:"How many speakers are there in Section 3?",o:["One","Usually two or three"],a:1,why:"Section 3 is a discussion between students and sometimes a tutor."},
 {q:"“I'll do the statistics” tells you…",o:["who will do a task","an opinion about statistics"],a:0,why:"Listen for “I'll…”, “could you…” to know who does what."}],
"l-s4":[{q:"Section 4 is…",o:["a conversation","a lecture or talk by one speaker"],a:1,why:"Section 4 is an academic monologue."},
 {q:"How can you keep your place in the notes?",o:["Follow the headings and signposts like “turning now to…”","Count the seconds","Look at the next page"],a:0,why:"Signposts tell you when the speaker moves to a new heading."},
 {q:"Most Section 4 answers are…",o:["nouns","linking words"],a:0,why:"Notes usually need nouns; check singular or plural."}],
"w-t1":[{q:"What must a Task 1 overview contain?",o:["The main trends or features, without detailed numbers","Every number in the chart","Your opinion"],a:0,why:"The overview summarises the main features; details go in body paragraphs."},
 {q:"Should you explain why the changes happened?",o:["Yes","No, report only what the data shows"],a:1,why:"Task 1 reports data; reasons not shown are not rewarded."},
 {q:"Minimum length for Task 1?",o:["100 words","150 words","250 words"],a:1,why:"Task 1 needs at least 150 words."}],
"w-line":[{q:"Which preposition is correct? “Sales rose ___ 20 to 45.”",o:["from","of","in"],a:0,why:"rose from 20 to 45."},
 {q:"“Peaked at” describes…",o:["the highest point","the lowest point","a stable trend"],a:0,why:"To peak = to reach the highest point."},
 {q:"Which adverb shows a small change?",o:["dramatically","slightly","sharply"],a:1,why:"Slightly = a small change."}],
"w-bar":[{q:"“Women did four times as much housework as men” is…",o:["a comparison","an overview","an opinion"],a:0,why:"It compares two groups with a figure."},
 {q:"Which is correct?",o:["more higher","much higher","most high"],a:1,why:"Use “much/far/significantly higher”."},
 {q:"Good bar chart paragraphs…",o:["describe each bar in turn","group bars with similar patterns"],a:1,why:"Grouping shows selection and comparison."}],
"w-table":[{q:"In a table task you should…",o:["describe every number","select key figures, highs, lows and exceptions"],a:1,why:"Selection is part of Task Achievement."},
 {q:"An exception (the one country that fell) is useful because…",o:["it makes a strong overview point","it should be ignored"],a:0,why:"Exceptions are key features."},
 {q:"“By far the largest” is used to…",o:["emphasise a big difference","show a small difference"],a:0,why:"“By far” emphasises a clear lead."}],
"w-pie":[{q:"25% can be described as…",o:["a quarter","a third","the majority"],a:0,why:"25% = a quarter."},
 {q:"“Accounted for” means…",o:["made up a share of","increased","decreased"],a:0,why:"X accounted for 30% = X made up 30%."},
 {q:"With two pie charts from different years, focus on…",o:["how the proportions changed","the colours"],a:0,why:"Compare the changes between years."}],
"w-proc":[{q:"Man-made processes are usually described with…",o:["the passive voice","the future tense","questions"],a:0,why:"e.g. “The clay is dug from the ground.”"},
 {q:"A process overview often states…",o:["the number of stages and the start and end","your opinion of the process"],a:0,why:"e.g. “The process consists of seven stages, from digging to delivery.”"},
 {q:"Which is a sequencing word?",o:["Subsequently","However","Although"],a:0,why:"Subsequently = after that."}],
"w-map":[{q:"“The factory was demolished” describes…",o:["a change","a location","a number"],a:0,why:"Demolished = knocked down."},
 {q:"Which tense describes past changes on maps?",o:["past simple passive","present continuous"],a:0,why:"e.g. “The warehouses were converted into apartments.”"},
 {q:"Should you mention features that did not change?",o:["Yes, briefly","Never"],a:0,why:"Mentioning what stayed the same gives a complete picture."}],
"w-t2":[{q:"How much is Task 2 worth compared with Task 1?",o:["the same","twice as much"],a:1,why:"Task 2 counts double."},
 {q:"The question has two parts. You answer one well.",o:["Task Response can still be high","Task Response is limited"],a:1,why:"Every part of the question must be answered."},
 {q:"How long should you plan?",o:["About 5 minutes","No planning","20 minutes"],a:0,why:"A short plan gives a clear position and structure."}],
"w-op":[{q:"In an opinion essay you must…",o:["give a clear position and keep it","discuss both sides without deciding"],a:0,why:"A clear, consistent position is required."},
 {q:"Is partial agreement acceptable?",o:["Yes, if explained clearly","No"],a:0,why:"You may partly agree if you explain which part and why."},
 {q:"The conclusion should…",o:["restate your position","introduce new ideas"],a:0,why:"Do not add new ideas in the conclusion."}],
"w-disc":[{q:"“Discuss both views and give your opinion” requires…",o:["only your opinion","both views and your opinion"],a:1,why:"Missing either view or your opinion limits Task Response."},
 {q:"A good structure is…",o:["one paragraph for each view","one long paragraph"],a:0,why:"Separate paragraphs make each view clear."},
 {q:"Where can you give your opinion?",o:["In the introduction and conclusion (and/or body)","Nowhere"],a:0,why:"State it clearly, usually in the introduction and conclusion."}],
"w-prob":[{q:"In a problem–solution essay, solutions should…",o:["match the problems you described","be unrelated"],a:0,why:"Link each solution to a problem."},
 {q:"Which is a better solution?",o:["“The government should do something.”","“Councils could fund free health checks for over-60s.”"],a:1,why:"Specific solutions show development."},
 {q:"How many main problems should you develop?",o:["Two, well explained","Ten, listed"],a:0,why:"Development matters more than number."}],
"w-adv":[{q:"“Do the advantages outweigh the disadvantages?” You must…",o:["say which is greater","list them only"],a:0,why:"The question asks for a judgement."},
 {q:"“Why is this happening? Is it positive?” has…",o:["one question","two questions to answer"],a:1,why:"Answer both, ideally in separate paragraphs."},
 {q:"Which word overgeneralises?",o:["everyone","many people"],a:0,why:"Avoid absolute words like everyone, always."}],
"w-cc":[{q:"Each body paragraph should have…",o:["one main idea","as many ideas as possible"],a:0,why:"One central idea per paragraph."},
 {q:"Starting every sentence with a linking word is…",o:["good style","mechanical and penalised"],a:1,why:"Over-use of linkers lowers Coherence and Cohesion."},
 {q:"“This” in “This leads to traffic” is an example of…",o:["referencing","a linking word"],a:0,why:"Referencing words point back to earlier ideas."}],
"w-lr":[{q:"Which is a natural collocation?",o:["make a threat to health","pose a threat to health"],a:1,why:"We say “pose a threat”."},
 {q:"Which is too informal for an essay?",o:["kids","children"],a:0,why:"Use formal vocabulary in Academic Writing."},
 {q:"Repeating the question's key words many times…",o:["shows range","limits Lexical Resource"],a:1,why:"Paraphrase key words to show range."}],
"w-gra":[{q:"Which is correct?",o:["informations","information"],a:1,why:"Information is uncountable."},
 {q:"“If governments invested more, fewer people would drive” is…",o:["a second conditional","a past simple sentence"],a:0,why:"A complex structure that shows range."},
 {q:"Which sentence has an article error?",o:["Government should invest more.","The government should invest more."],a:0,why:"Use “the government” for a country's government."}],
"s-p1":[{q:"A good Part 1 answer is…",o:["one word","two or three natural sentences"],a:1,why:"Answer + reason + detail."},
 {q:"Should you memorise Part 1 answers?",o:["Yes","No, they sound unnatural"],a:1,why:"Examiners notice memorised answers."},
 {q:"The question is “Did you…?” You should answer in…",o:["the past tense","the future tense"],a:0,why:"Match the tense of the question."}],
"s-p2":[{q:"How long do you prepare in Part 2?",o:["1 minute","5 minutes"],a:0,why:"You get one minute to make notes."},
 {q:"How long should you speak?",o:["Up to 2 minutes","30 seconds"],a:0,why:"Keep talking until the examiner stops you."},
 {q:"Your notes should be…",o:["keywords","full sentences"],a:0,why:"Keywords are faster and help you speak naturally."}],
"s-p3":[{q:"Part 3 answers should be about…",o:["only your own life","society and general ideas"],a:1,why:"Part 3 discusses wider issues."},
 {q:"A strong Part 3 answer includes…",o:["opinion, reason and example","just “yes” or “no”"],a:0,why:"Develop each answer."},
 {q:"Which phrase is used to speculate?",o:["It's quite likely that…","I was born in…"],a:0,why:"Speculation language suits future questions."}],
"s-fc":[{q:"Which is better than a long silence?",o:["A natural filler like “let me think”","Stopping completely"],a:0,why:"Short fillers keep speech flowing."},
 {q:"Discourse markers such as “the thing is” help…",o:["organise speech","make speech shorter"],a:0,why:"They signal structure."},
 {q:"If you make a mistake, you should…",o:["correct it quickly and continue","start the answer again"],a:0,why:"Quick self-correction keeps fluency."}],
"s-lr":[{q:"You forget the word “stapler”. You should…",o:["stop","paraphrase: “the thing you use to join papers”"],a:1,why:"Paraphrasing keeps you talking and shows resource."},
 {q:"Which is a collocation?",o:["a tight deadline","a narrow deadline"],a:0,why:"We say “a tight deadline”."},
 {q:"Idioms should be used…",o:["in every answer","only when natural and correct"],a:1,why:"Forced idioms lower your score."}],
"s-gra":[{q:"“I've been learning English for six years” uses…",o:["present perfect continuous","past simple"],a:0,why:"It shows range for experience up to now."},
 {q:"Which adds grammatical range?",o:["If I had more time, I'd travel more.","I travel. I like it."],a:0,why:"A conditional sentence shows complex structure."},
 {q:"In a Part 2 story about the past, use…",o:["past tenses","only present simple"],a:0,why:"Past events need past forms."}],
"s-p":[{q:"Where is the stress in “photography”?",o:["PHO-to-gra-phy","pho-TO-gra-phy","pho-to-gra-PHY"],a:1,why:"pho-TO-gra-phy."},
 {q:"Speaking in “chunks” means…",o:["pausing between meaningful groups of words","speaking as fast as possible"],a:0,why:"Chunking makes you easier to follow."},
 {q:"The aim of pronunciation practice is…",o:["a native accent","being clear and easy to understand"],a:1,why:"Clarity, not accent, is assessed."}]
};

/* Grammar focus: articles. Added from the "IELTS Article Mastery" skill sheet. */
(()=>{
const i=LESSONS.findIndex(x=>x.id==="w-gra");
LESSONS.splice(i+1,0,{id:"w-art",skill:"w",title:"Grammar focus: articles (a/an, the, no article)",
 tests:"Articles are one of the most frequent errors examiners see. They count under Grammatical Range and Accuracy, which is 25% of your Writing band and 25% of your Speaking band. Error-free sentences, including correct articles, are needed for Band 7 and above.",
 steps:[
  "<b>First mention → second mention (a/an → the).</b> Introduce a singular countable noun with <i>a/an</i>; switch to <i>the</i> once the reader knows exactly which one. Choose <i>a</i> or <i>an</i> by the first <u>sound</u>, not the first letter: <i>a university</i>, <i>a uniform decline</i>, <i>an hour</i>, <i>an overall drop</i>.",
  "<b>General → no article; specific → the.</b> For general statements, use no article before plural or uncountable nouns: <i>Technology plays a vital role in education.</i> Add <i>the</i> only when you mean a particular group or dataset: <i>the students surveyed in 2020</i>.",
  "<b>Institutions: purpose → no article; building → the.</b> <i>go to university, attend school, be in hospital, go to work</i> describe the activity. Use <i>the</i> for a specific building: <i>interviews at the university in Sydney</i>.",
  "<b>Places and subjects.</b> No article before most countries, cities, continents and academic subjects: <i>Japan, France, Riyadh, Asia, Economics</i>. Use <i>the</i> with political titles (<i>Kingdom, Republic, States</i>), plural names, oceans and rivers: <i>the United Kingdom, the United States, the Netherlands, the Atlantic, the Nile</i>.",
  "<b>Fixed patterns.</b> Jobs take <i>a/an</i> (<i>She works as an academic researcher</i>). <i>The</i> + adjective names a whole social group (<i>the unemployed, the elderly, the rich</i>). No article after <i>by</i> for transport (<i>by bus, by train</i>) or with everyday meals (<i>have lunch</i>).",
  "<b>60-second proofread before you finish.</b> (1) Every singular countable noun has an article: <i>chart, percentage, trend, problem, solution</i>. (2) No <i>the</i> before general plurals or uncountables: <i>technology, education, research, people</i>. (3) <i>a</i> or <i>an</i> matches the first sound. (4) <i>The</i> before <i>UK, USA, Netherlands</i>."
 ],
 example:"<b>Task 1:</b> “The diagram illustrates <u>a process</u> for recycling plastic waste. In stage 1, <u>a container</u> collects waste. <u>The container</u> is then transported to <u>a facility</u>.”<br><b>Task 1:</b> “Figures for <u>Japan</u> and <u>France</u> rose steadily, while spending in <u>the United Kingdom</u> and <u>the United States</u> dipped.”<br><b>Task 2:</b> “<u>Technology</u> plays a vital role in education, and <u>students</u> who study abroad develop independence. However, fewer young people go to <u>university</u> immediately after school, so governments should help <u>the unemployed</u>.”",
 mistakes:[
  "✗ The chart shows increase in revenue. → ✓ The chart shows <b>an</b> increase in revenue. (<i>increase</i> is singular countable)",
  "✗ The research is essential for society. → ✓ <b>Research</b> is essential for society. (general uncountable noun)",
  "✗ The rich people should pay more tax. → ✓ <b>The rich</b> should pay… or <b>Rich people</b> should pay… (social group)",
  "✗ In United Kingdom, the trend rose. → ✓ In <b>the</b> United Kingdom… (political title)",
  "✗ It experienced an uniform decline. → ✓ It experienced <b>a</b> uniform decline. (<i>uniform</i> starts with a /juː/ sound)",
  "✗ Many students go to the university. → ✓ Many students go to <b>university</b>. (the activity, not a building)"
 ],
 lang:["a process / an increase","the + second mention","Ø technology, Ø education","go to university / at the university","the United Kingdom, the United States","Japan, France, Economics","the elderly, the unemployed","work as an engineer","by bus, have lunch"],
 shadow:["The graph shows an overall increase in the number of students who went to university.","The figure for the United Kingdom was higher than the figure for France.","Technology has changed the way people work, and the changes are likely to continue."],
 link:{kind:"w",all:true}});
QUIZ["w-art"]=[
 {q:"“The chart shows ___ increase in revenue.”",o:["an","the","(no article)"],a:0,why:"First mention of a singular countable noun takes a/an; increase starts with a vowel sound."},
 {q:"Which is correct for a general statement?",o:["The research is essential for society.","Research is essential for society."],a:1,why:"General uncountable nouns take no article."},
 {q:"“It experienced ___ uniform decline.”",o:["a","an"],a:0,why:"Uniform starts with the consonant sound /juː/, so use a."},
 {q:"Which is correct?",o:["In United Kingdom, the trend rose.","In the United Kingdom, the trend rose."],a:1,why:"Countries with Kingdom, Republic or States in their name take the."},
 {q:"“Many students go to ___ university after school.”",o:["the","(no article)"],a:1,why:"Go to university describes the activity, not a particular building."},
 {q:"Which refers to a whole social group correctly?",o:["The elderly need better healthcare.","The elderly people needs better healthcare."],a:0,why:"The + adjective (the elderly, the unemployed) names the whole group."}
];
})();

/* Additions from the uploaded guides: "IELTS Article Mastery" (PDF versions) and the
   "IELTS Speaking Examiner's Book: Master Skills & Strategy Guide". */
(()=>{
const L=id=>LESSONS.find(x=>x.id===id);
/* ---- Articles: extra details and the diagnostic rapid self-test ---- */
const a=L("w-art");
if(a){
 a.tests+=" Remember: a singular countable noun must <b>always</b> have an article or another determiner (<i>a, the, this, my, each</i>).";
 a.steps[0]=a.steps[0].replace("<i>a university</i>, <i>a uniform decline</i>,","<i>a university</i>, <i>a European trend</i>, <i>a uniform decline</i>,");
 a.steps[2]=a.steps[2].replace("<i>go to work</i>","<i>go to work, go to bed</i>");
 a.steps[3]=a.steps[3].replace("<i>Japan, France, Riyadh, Asia, Economics</i>","<i>Japan, London, Riyadh, Asia, Economics, Environmental Science</i>").replace("oceans and rivers: ","oceans, rivers and mountain ranges: ").replace("<i>the Atlantic, the Nile</i>","<i>the Pacific, the Thames, the Alps</i>");
 a.steps[4]=a.steps[4].replace("or with everyday meals (<i>have lunch</i>).","or with everyday meals (<i>have lunch</i>), but use <i>the</i> for a particular meal: <i>The lunch provided was excellent.</i>");
 a.lang.push("go to bed / be in hospital","the Pacific, the Alps");
 QUIZ["w-art"].push(
  {q:"Rapid self-test (Task 1): “The diagram illustrates ___ process of manufacturing paper.”",o:["a","the","(no article)"],a:0,why:"First mention of a singular countable noun takes the indefinite article a."},
  {q:"Rapid self-test (Task 2): “___ information is crucial for decision-making.”",o:["The","An","(no article)"],a:2,why:"An uncountable noun used in a general sense takes no article."},
  {q:"Rapid self-test (places): “The study compared data from ___ Netherlands and ___ Japan.”",o:["the … the","the … (no article)","(no article) … (no article)"],a:1,why:"Plural country names take the; most singular country names take no article."},
  {q:"Rapid self-test (transport): “Most commuters travel ___ bus.”",o:["by the","by a","by"],a:2,why:"by + transport is a fixed chunk with no article."});
}
/* Speaking grammar: point to articles too */
const sg=L("s-gra");
if(sg){sg.steps.push("Check articles while you speak: <i>a/an</i> for first mention and jobs (<i>I work as an engineer</i>), no article for general ideas (<i>Technology has changed education</i>), and <i>go to university / go to work</i>. See the Writing lesson “Grammar focus: articles”.");
 sg.mistakes.push("Dropping articles before singular nouns (“I live in big city”).");}

/* ---- Speaking: new lesson 1, the examiner's strategies ---- */
const first=LESSONS.findIndex(x=>x.skill==="s");
LESSONS.splice(first,0,{id:"s-gold",skill:"s",title:"How the Speaking test works: the examiner's 8 strategies",
 tests:"The Speaking test lasts 11–14 minutes in three parts. You are marked on four criteria, each worth 25%: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, and Pronunciation. A good Part 1 or Part 3 answer is short and complete: a direct answer, a reason and an example, in about 20–40 seconds.",
 steps:[
  "<b>Don't memorise answers word for word.</b> Use model answers as frameworks, not scripts. Examiners notice memorised speeches from the flat intonation and rigid delivery. Add your own real experiences.",
  "<b>Practise aloud every day.</b> Reading silently does not build fluency. Say your answer out loud first, then compare its structure, vocabulary and flow with a Band 8 model.",
  "<b>Control your tenses.</b> Listen for the tense in the question (present simple, past simple, future, present perfect) and make it the main tense of your answer.",
  "<b>Learn flexible chunks, not paragraphs.</b> Connectors such as <i>In general, Looking back, For that reason, As a result, Because of that</i> fit almost any topic.",
  "<b>Personalise every answer.</b> Change the activities, preferences and examples to your own life but keep a clear structure. Real answers sound confident.",
  "<b>Use the 20–40 second method in Parts 1 and 3.</b> Direct answer → reason → short explanation or example → a clean final sentence. Don't over-talk.",
  "<b>Record and check yourself.</b> Record practice on your phone. Listen for hesitation, “uhm/ah”, repeated words, self-correction and robotic delivery. Repeat until it is smooth.",
  "<b>Practise topics in random order.</b> The exam is spontaneous, so pick random prompts and cover 3–5 different topics a day.",
  "<b>60-second self-check before you speak:</b> (1) Did I answer the exact question straight away, without repeating it word for word? (2) Does my tense match the question? (3) Did I use natural connectors? (4) Did I speak for 20–40 seconds in Parts 1 and 3, and 1–2 minutes in Part 2?"
 ],
 example:"<table class=\"tbl\" style=\"width:100%;font-size:15px\"><thead><tr><th style=\"text-align:left\">Criterion</th><th style=\"text-align:left\">Band 7</th><th style=\"text-align:left\">Band 8 and above</th></tr></thead><tbody>"+
  "<tr><td><b>Fluency and coherence</b></td><td>Speaks at length without noticeable effort; occasional hesitation or repetition.</td><td>Speaks fluently with only rare repetition or self-correction; develops topics coherently.</td></tr>"+
  "<tr><td><b>Lexical resource</b></td><td>Uses vocabulary flexibly, including some less common and idiomatic items.</td><td>Uses a wide vocabulary readily to give precise meaning; uses idiomatic language skilfully.</td></tr>"+
  "<tr><td><b>Grammatical range and accuracy</b></td><td>Uses a range of complex structures; frequent error-free sentences.</td><td>Uses a wide range of structures; most sentences are error-free.</td></tr>"+
  "<tr><td><b>Pronunciation</b></td><td>Easy to understand throughout.</td><td>Uses stress, rhythm and intonation smoothly; easy to understand throughout.</td></tr></tbody></table>"+
  "<p style=\"margin:10px 0 0\"><b>Q:</b> What kind of food do you usually like to eat?<br><b>A:</b> “I usually prefer simple, fresh meals that aren't too heavy. <u>In general</u>, I go for grilled fish and salad, mainly because I work long hours and heavy food makes me tired. <u>For that reason</u>, I rarely eat fast food.” (direct answer → reason → example → conclusion)</p>",
 mistakes:["Reciting a memorised answer: the examiner will change the question.","Answering in the wrong tense, e.g. present simple for a question about your childhood.","One-word answers in Part 1, or two-minute speeches that never stop.","Practising silently or always in the same topic order."],
 lang:["In general, …","Looking back, …","For that reason, …","As a result, …","Because of that, …"],
 shadow:["I usually prefer simple, fresh meals that aren't too heavy.","Looking back, I think science was the subject I enjoyed most at school.","For that reason, I'm planning to take a course in project management next year."],
 link:{kind:"s",part:0}});
QUIZ["s-gold"]=[
 {q:"How long should a typical Part 1 or Part 3 answer be?",o:["5–10 seconds","20–40 seconds","2 minutes"],a:1,why:"A direct answer, a reason and an example fit in about 20–40 seconds."},
 {q:"How is the Speaking band made up?",o:["Four criteria, 25% each","Mostly grammar","Mostly pronunciation"],a:0,why:"Fluency and Coherence, Lexical Resource, Grammar and Pronunciation are equal."},
 {q:"What is the best way to use model answers?",o:["Memorise them word for word","Use them as frameworks and add your own experiences"],a:1,why:"Examiners notice memorised speeches; personal answers sound natural."},
 {q:"“What subject did you enjoy most when you were younger?” Your main tense should be…",o:["present simple","past simple","future"],a:1,why:"The question asks about the past, so answer in the past simple."},
 {q:"Which habit best builds speaking fluency?",o:["Reading model answers silently","Recording yourself speaking and listening back"],a:1,why:"Recording shows hesitation, repetition and robotic delivery so you can fix them."}
];

/* ---- Speaking: new lesson, tense control ---- */
const p1=LESSONS.findIndex(x=>x.id==="s-p3");
LESSONS.splice(p1+1,0,{id:"s-tense",skill:"s",title:"Tense control: match your answer to the question",
 tests:"Grammatical Range and Accuracy (25% of your Speaking band) rewards accurate tenses. Every question signals a time frame. Answering in that tense, and changing tense when your answer moves in time, is one of the quickest ways to show control.",
 steps:[
  "Listen for the verb in the question: <i>do you usually…</i> (present simple), <i>did you…</i> (past simple), <i>will you / are you going to…</i> (future), <i>how long have you been…</i> (present perfect continuous).",
  "Start your answer in the same tense, then add a reason and an example.",
  "Change tense only when your meaning changes: <i>I usually cook at home, but last week I tried a new restaurant.</i>",
  "Part 3 often asks you to <b>compare</b> or <b>predict</b>. For comparisons, use comparative forms and a balanced ending; for predictions, use <i>will, is likely to, I suspect</i> and a contrast.",
  "In Part 2 stories, keep the past tenses consistent and finish with how you feel now (present)."
 ],
 example:"<table class=\"tbl\" style=\"width:100%;font-size:15px\"><thead><tr><th style=\"text-align:left\">Question type</th><th style=\"text-align:left\">Examiner asks</th><th style=\"text-align:left\">Band 8 starter</th></tr></thead><tbody>"+
  "<tr><td><b>Present simple</b> (habits, facts)</td><td>What kind of food do you usually like to eat?</td><td>“I usually prefer simple, fresh meals … In general, I go for …”</td></tr>"+
  "<tr><td><b>Past simple</b> (memories)</td><td>What subject did you enjoy most when you were younger?</td><td>“When I was younger, I really enjoyed science because … Looking back, it was …”</td></tr>"+
  "<tr><td><b>Future</b> (plans)</td><td>What job will you probably do in the future?</td><td>“In the future, I'll probably choose a career that matches my … For that reason, I plan to …”</td></tr>"+
  "<tr><td><b>Present perfect continuous</b></td><td>How long have you been living in your current home?</td><td>“I've been living in my current flat for over … During that time, I've been …”</td></tr>"+
  "<tr><td><b>Comparison</b> (Part 3)</td><td>Are modern buildings better than old buildings?</td><td>“Modern buildings offer better facilities, whereas historic ones have … Both have their own value.”</td></tr>"+
  "<tr><td><b>Prediction</b> (Part 3)</td><td>Do you think people will read fewer physical books?</td><td>“I suspect digital formats will become dominant because they're convenient; however, printed books will …”</td></tr></tbody></table>",
 mistakes:["“When I was a child, I play football every day.” → <b>played</b>","“How long have you lived here?” — “I live here since 2019.” → <b>I've lived / I've been living</b> here since 2019.","Predicting with the present simple: “In the future people read fewer books.” → <b>will read</b>"],
 lang:["I usually … / In general, …","When I was younger, …","Looking back, …","I'll probably … / I'm planning to …","I've been … for / since …","whereas … / Both have their own value.","I suspect … will …; however, …"],
 shadow:["When I was younger, I really enjoyed science because our teacher made every lesson practical.","I've been living in my current flat for over three years, and I've really settled in.","I suspect digital formats will become dominant; however, printed books will never disappear completely."],
 link:{kind:"s",part:0}});
QUIZ["s-tense"]=[
 {q:"“How long have you been living in your current home?” Start with…",o:["I live here for five years.","I've been living here for five years."],a:1,why:"How long have you been…? asks for the present perfect continuous."},
 {q:"“What job will you probably do in the future?” Which starter fits best?",o:["In the future, I'll probably …","When I was younger, I …"],a:0,why:"A future question needs a future form."},
 {q:"“Do you think people will read fewer physical books?” This is a…",o:["comparison question","prediction question"],a:1,why:"Will people…? asks you to predict, so use will, likely, I suspect."},
 {q:"Which sentence is correct?",o:["When I was a child, I play football every day.","When I was a child, I played football every day."],a:1,why:"A finished past time needs the past simple."}
];

/* ---- Part 1, 2, 3 and fluency: extra examiner advice ---- */
const s1=L("s-p1");
if(s1){s1.steps.push("Keep each answer to 2–4 sentences, about 20–40 seconds: direct answer, reason, example or detail, and a short final sentence.");
 s1.lang=(s1.lang||[]).concat(["In general, …","Mainly because …","For example, …"]);}
const s2=L("s-p2");
if(s2){s2.steps.push("Make sure your notes cover <b>who, when, where, what happened</b> and <b>why it was memorable</b>, so you always have something to say.");
 s2.lang=(s2.lang||[]).concat(["It happened a few months ago, when …","What impressed me most was …"]);}
const s3=L("s-p3");
if(s3){s3.steps.push("Recognise the question type: <b>opinion</b>, <b>comparison</b>, <b>prediction</b> or <b>advantages and disadvantages</b>. Answer with a clear position, look at it from more than one side, and ground it in a real-world example.");
 s3.lang=(s3.lang||[]).concat(["…, whereas …","I suspect that …","A real-life example of this is …"]);}
const fc=L("s-fc");
if(fc){fc.steps.push("Record yourself on your phone and listen for long pauses, “uhm/ah”, repeated words and over-correcting; repeat the answer until it flows.");
 fc.lang=(fc.lang||[]).concat(["Looking back, …","For that reason, …","As a result, …","Because of that, …"]);}
})();

/* Built-in teacher lessons: short workshops shown under Course → Teacher lessons for every user. */
var TL_BUILTIN=[
{id:"tl-plan",unit:"1. Getting started",skill:"all",mins:20,title:"Your IELTS game plan: from first test to exam day",
 goal:"Know your starting band in each skill and leave with a realistic weekly plan.",
 warm:"Write down three answers: Why do you need IELTS? What overall band do you need? By what date?",
 teach:["IELTS gives a band from 0 to 9 for each skill. Your overall band is the average of the four, rounded to the nearest half band.","Moving up by half a band usually takes several weeks of regular practice, and a full band takes much longer, so start early.","Your weakest skill pulls the average down the most. Spend about half of your time there.","Little and often beats one long session: 30–40 minutes a day, 5 days a week, is a strong plan."],
 activity:{title:"Build your 4-week plan",steps:["This week: take one Reading test, one Listening test, one Writing test and one Speaking test on this platform. They are your baseline.","Open <b>My progress</b> and find your lowest skill.","Plan the next 3 weeks: 2 sessions on your weakest skill, 1 on each other skill, and one Course lesson every week.","In week 4, take a full <b>Mock exam</b> and compare it with your baseline."]},
 challenge:"Put your four study times in your work calendar now, as if they were meetings.",
 practice:["t1","l1"],extra:[["startW",0,"Practise: Writing Test 1"],["startS",0,"Practise: Speaking Test 1"]]},
{id:"tl-tfng",unit:"2. Reading",skill:"r",mins:25,title:"True, False or Not Given: the detective workshop",
 goal:"Answer True/False/Not Given questions by finding evidence, not by guessing.",
 warm:"Think about it: what is the difference between “the text says the opposite” and “the text does not say”?",
 teach:["<b>True</b>: the text says the same thing, usually in different words.","<b>False</b>: the text says the opposite, or something that cannot be true at the same time.","<b>Not Given</b>: the text does not tell you. Don't use your own knowledge or common sense.","Watch the small words: <i>all, some, most, only, always, never, more than</i>. One word can change the answer.","The answers come in the same order as the text, so move forward through the passage."],
 activity:{title:"Find the evidence",text:"<i>A 2024 survey at a technical college found that 68% of trainees used a mobile phone to study. Most of them preferred short videos to written notes, although teachers reported that written notes led to better exam results. The college now plans to offer more video lessons.</i> (sample text)",
  qs:[["More than two-thirds of the trainees used a phone to study.","TRUE: 68% is more than two-thirds (66.7%)."],["Most trainees preferred written notes.","FALSE: most preferred short videos."],["The survey was carried out at several colleges.","FALSE: it was one technical college."],["Teachers want trainees to stop using phones for study.","NOT GIVEN: the text does not say what teachers want."],["Teachers found that written notes gave better exam results.","TRUE: teachers reported that written notes led to better results."]]},
 challenge:"In your next Reading test, write the line number of your evidence next to every T/F/NG answer.",
 practice:["t2","t3"]},
{id:"tl-time",unit:"2. Reading",skill:"r",mins:20,title:"Beat the clock: 20 minutes per passage",
 goal:"Finish all 40 Reading questions in 60 minutes.",
 warm:"How long did your last Reading test take? Which passage took the longest?",
 teach:["Give each passage about 20 minutes. Passage 3 is the hardest, so try to save 2 extra minutes from Passage 1.","Skim first (2 minutes): read the title, the first sentence of each paragraph and any words in bold.","Then read the questions and <b>scan</b> for names, numbers and key words.","If a question takes more than 90 seconds, guess, flag it and move on. A blank answer always scores zero.","Leave 2 minutes at the end to check spelling and fill every blank."],
 activity:{title:"Timed sprint",steps:["Start Reading Test 4 and work on <b>Passage 1 only</b>.","Set a 20-minute alarm on your phone.","When the alarm rings, stop, then guess any blanks.","Submit and look at the answer review: was the problem time, vocabulary or the question type?"]},
 challenge:"This week, do one passage a day in exactly 20 minutes.",
 practice:["t4","t5"]},
{id:"tl-distract",unit:"3. Listening",skill:"l",mins:20,title:"Listen like an examiner: predict, catch the change, check",
 goal:"Avoid the most common Listening trap: the speaker changes their mind.",
 warm:"Before you listen, look at a gap: “Number of guests: ____”. What kind of word goes there?",
 teach:["<b>Predict</b> before the audio starts: is the gap a number, a date, a name or a noun? Singular or plural?","<b>Catch the change</b>: speakers often say one answer and then correct it: <i>actually, sorry, no wait, in fact, rather</i>. The second answer is usually right.","<b>Check</b> spelling and word limits. “NO MORE THAN TWO WORDS” means two words or fewer, or your answer is wrong.","Names are often spelled out letter by letter, and numbers are often repeated."],
 activity:{title:"Spot the correction",text:"<b>Receptionist:</b> So that's a table for six people on Thursday evening?<br><b>Caller:</b> Actually, can we make it eight? Two colleagues are joining us. And Thursday's difficult now, so Wednesday would be better.<br><b>Receptionist:</b> No problem. Could I have your surname?<br><b>Caller:</b> Yes, it's Al-Harbi, that's H-A-R-B-I.",
  qs:[["Number of people: ____","8 (not six: the caller corrects it with “actually”)."],["Day of the booking: ____","Wednesday (Thursday is changed)."],["Surname: Al-____","Harbi: it is spelled out letter by letter."]]},
 challenge:"In your next Listening test, underline every <i>actually, sorry, in fact</i> you hear in the transcript after you submit.",
 practice:["l2","l11"]},
{id:"tl-habit",unit:"3. Listening",skill:"l",mins:15,title:"Six minutes a day: a listening habit that works",
 goal:"Build listening speed and vocabulary with a short daily routine.",
 warm:"When do you have 10 free minutes every day? On the way to work, at lunch, before bed?",
 teach:["Short daily listening improves your ear faster than one long weekly session.","BBC Learning English publishes <b>6 Minute English</b>, a short weekly programme with a free transcript, a vocabulary list and a quiz.","Use the same routine every time so it becomes a habit."],
 activity:{title:"The 4-step routine",steps:["<b>Listen once</b> without the transcript. Write the topic in one sentence.","<b>Listen again</b> and write down 5 new words or phrases.","<b>Read the transcript</b> and check your notes.","<b>Shadow</b>: replay one minute and speak along with the presenters, copying their rhythm."]},
 challenge:"Do the routine three times this week. Use your 5 new phrases in your next Speaking test.",
 practice:["l13"],link:["https://www.bbc.co.uk/learningenglish","Open BBC Learning English"]},
{id:"tl-overview",unit:"4. Writing",skill:"w",mins:25,title:"Writing Task 1: the overview in 5 minutes",
 goal:"Write a clear overview, the single most important paragraph in Task 1.",
 warm:"Look at any chart: what are the two biggest things you notice in 10 seconds?",
 teach:["Without an overview, Task Achievement is limited to Band 5, however good your details are.","The overview gives the main trends or the biggest differences, <b>without numbers</b>.","Start with <i>Overall, …</i> and write one or two sentences.","Put it after the introduction or at the end. Both are fine."],
 activity:{title:"Write the overview",text:"<b>Percentage of trainees using online learning (sample data)</b><br>Men: 20% (2015), 45% (2020), 70% (2025)<br>Women: 15% (2015), 50% (2020), 80% (2025)",
  qs:[["Write one “Overall, …” sentence for this data. Then reveal the model.","<b>Model:</b> “Overall, the proportion of both male and female trainees using online learning rose sharply over the decade, and women overtook men from 2020 onwards.” It names the main trend (a sharp rise) and the key comparison (women overtook men), with no numbers."],["Which detail would you put in the next paragraph?","For example: women rose from 15% to 80%, the largest increase; men rose from 20% to 70%."]]},
 challenge:"Before you start your next Task 1, write your overview first, in under 5 minutes.",
 practice:[],extra:[["startW",1,"Practise: Writing Test 2"],["startW",2,"Practise: Writing Test 3"]]},
{id:"tl-peel",unit:"4. Writing",skill:"w",mins:30,title:"Writing Task 2: plan in 5 minutes, write with PEEL",
 goal:"Plan a clear essay and build body paragraphs that examiners reward.",
 warm:"Agree or disagree in one sentence: “Technical skills are more important than English for young engineers.”",
 teach:["Spend 5 minutes planning: your position, two main ideas, and one example for each.","Build each body paragraph with <b>PEEL</b>: <b>P</b>oint, <b>E</b>xplain, <b>E</b>xample, <b>L</b>ink back to the question.","State your position in the introduction and repeat it in the conclusion. Don't change your mind halfway.","Aim for 260–290 words. Fewer than 250 words loses marks."],
 activity:{title:"Build one PEEL paragraph",text:"<b>Question:</b> Some people think that technical skills are more important than English for young engineers. To what extent do you agree?",
  qs:[["Write the Point sentence for a paragraph that disagrees.","<b>Model:</b> “However, English is equally important, because modern engineering work is international.”"],["Now explain and give an example, then reveal the full model.","<b>Model paragraph:</b> “However, English is equally important, because modern engineering work is international. Manuals, software and safety standards are usually written in English, and engineers often work with foreign suppliers. For example, a maintenance engineer who cannot read an English technical manual may make costly mistakes. Therefore, English is not an extra skill but part of an engineer's technical ability.” (Point → Explain → Example → Link)"]]},
 challenge:"Plan three different Task 2 questions in 5 minutes each, without writing the essays.",
 practice:[],extra:[["startW",4,"Practise: Writing Test 5"],["startW",8,"Practise: Writing Test 9"]]},
{id:"tl-story",unit:"5. Speaking",skill:"s",mins:20,title:"The two-minute talk: Part 2 storytelling challenge",
 goal:"Speak for the full two minutes using a simple story structure.",
 warm:"Tell a partner (or your phone) about your best day at work, in 30 seconds.",
 teach:["Use your 1 minute of preparation to write <b>keywords</b> for each prompt: who, when, where, what happened, why it mattered.","Structure: set the scene → tell the story in the past → finish with why it matters to you now.","Storytelling phrases keep you going: <i>It happened about two years ago… What I remember most is… Looking back, …</i>","Keep talking until the examiner stops you. Two minutes is about 250–300 words."],
 activity:{title:"Cue card",text:"<b>Describe a skill you learned at work.</b><br>You should say: what the skill is · who taught you · how you learned it · and explain why it is useful to you.",
  qs:[["Write your keywords in 1 minute, then reveal the model notes.","<b>Model notes:</b> Excel dashboards · colleague Faisal · 2023, new reporting job · weekly sessions + YouTube + practice · saves hours, manager noticed."],["Record yourself for 2 minutes, then reveal a model opening.","<b>Model opening:</b> “I'd like to talk about building dashboards in Excel, which I learned about three years ago when I moved to a new reporting role. My colleague Faisal, who's a real expert, offered to teach me…”"]]},
 challenge:"Record one Part 2 answer a day for five days. Each day, try to speak 10 seconds longer.",
 practice:[],extra:[["startS",0,"Practise: Speaking Test 1"],["startS",3,"Practise: Speaking Test 4"]]},
{id:"tl-work",unit:"5. Speaking",skill:"s",mins:20,title:"Talking about your work and training",
 goal:"Answer the most common Part 1 and Part 3 questions about work with precise vocabulary.",
 warm:"In one sentence: what do you do at RPI, and what do you enjoy about it?",
 teach:["Work and study are almost always in Part 1, so prepare flexible language, not scripts.","Precise collocations raise your Lexical Resource score: <i>on-the-job training, hands-on experience, a steep learning curve, to meet tight deadlines, career progression, to upskill</i>.","In Part 3, move from your own job to society: training, technology and skills for the future, for example under Saudi Vision 2030."],
 activity:{title:"Upgrade the answer",qs:[["Basic: “My job is good. I learn many things.” Upgrade it, then reveal a model.","<b>Model:</b> “I find my job really rewarding. It involves a lot of hands-on work, and because the technology changes so fast, there's a steep learning curve, which keeps it interesting.”"],["Part 3: “Should companies pay for their employees' training?” Answer, then reveal a model.","<b>Model:</b> “On the whole, I think they should, because a well-trained workforce is more productive. For instance, when staff upskill in new software, the company benefits directly. That said, employees also have a responsibility to keep learning on their own.”"]]},
 challenge:"Use three of the collocations above in your next Speaking test.",
 practice:[],extra:[["startS",1,"Practise: Speaking Test 2"]]},
{id:"tl-examday",unit:"6. Exam day",skill:"all",mins:15,title:"Exam week: what to expect and how to stay calm",
 goal:"Arrive on test day knowing exactly what happens, so nothing surprises you.",
 warm:"What worries you most about the real exam? Write it down. We'll plan for it.",
 teach:["The order is usually Listening (about 30 minutes), Reading (60 minutes) and Writing (60 minutes), with no break between them. Speaking (11–14 minutes) may be on the same day or a different day.","Bring the same ID document you used to book the test.","On the computer test you type your answers; on the paper test, Listening gives you extra time to copy answers to the answer sheet.","In the last week, do one full Mock exam under real timing, then rest. Don't try to learn new topics the night before."],
 activity:{title:"Your exam-week checklist",steps:["Take one full Mock exam on this platform this week.","Ask your teacher to mark your Writing and Speaking and give a readiness decision.","Try the official free sample tests so you know the real screen layout.","Plan your route and arrive early."]},
 challenge:"Open the official sample tests and complete one section in the real format.",
 practice:[],link:["https://takeielts.britishcouncil.org/prepare-test/free-practice-tests","Official free IELTS practice tests (British Council)"]}
];
