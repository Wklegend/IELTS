/* IELTS marking criteria, summarised in our own words from the public IELTS band descriptors (bands 3–9).
   Used to brief the AI examiner, to show staff what each band means, and to guide teachers when marking. */
const RUBRIC={
 ta:{name:"Task Achievement",short:"Task",d:{
  9:"Fully meets every requirement of the task: a clear overview, with all key features fully and appropriately covered.",
  8:"Covers all requirements well: a clear overview, with key features well chosen, highlighted and illustrated; only rare lapses.",
  7:"Covers the requirements: a clear overview of the main trends, differences or stages; key features clearly highlighted but could be extended more.",
  6:"Addresses the requirements: an overview is attempted; key features are adequately presented but some details are irrelevant, inaccurate or missing.",
  5:"Generally addresses the task but recounts detail mechanically with no clear overview; key features not adequately covered; data may be inaccurate.",
  4:"Attempts the task but misses or confuses key features; the format may be unsuitable; content may be irrelevant, repetitive or inaccurate.",
  3:"Does not address the task: very few ideas, mostly irrelevant or repeated."}},
 tr:{name:"Task Response",short:"Task",d:{
  9:"Fully addresses every part of the question with a fully developed position and well extended, well supported ideas.",
  8:"Sufficiently addresses all parts; a well-developed response with relevant, extended and supported ideas.",
  7:"Addresses all parts; a clear position throughout; main ideas extended and supported, though some may over-generalise or lose focus.",
  6:"Addresses all parts, some more fully than others; a relevant position, though conclusions may be unclear or repetitive; some ideas under-developed.",
  5:"Addresses the task only partly; a position is given but development is unclear; few main ideas, not well developed, possibly repetitive.",
  4:"Responds minimally or off the point; the position is unclear; main ideas are few, hard to identify or unsupported.",
  3:"Does not adequately address any part of the question; no clear position; few, largely undeveloped or irrelevant ideas."}},
 cc:{name:"Coherence and Cohesion",short:"Coherence",d:{
  9:"Cohesion is so natural it attracts no attention; paragraphing is skilfully managed.",
  8:"Ideas are sequenced logically; all aspects of cohesion are well managed; paragraphing is sufficient and appropriate.",
  7:"Logically organised with clear progression; a range of linking devices, with some under- or over-use; each paragraph has a clear central topic.",
  6:"Organised coherently with overall progression; linking is effective but sometimes faulty or mechanical; paragraphing is not always logical.",
  5:"Some organisation but no overall progression; linking is inadequate, inaccurate or overused; may be repetitive; paragraphing may be inadequate.",
  4:"Not arranged coherently and no clear progression; basic linkers used inaccurately or repetitively; paragraphs may be missing.",
  3:"Ideas are not organised logically; a very limited range of linking that may not show how ideas relate."}},
 lr:{name:"Lexical Resource",short:"Vocabulary",d:{
  9:"A wide range of vocabulary used naturally and with sophisticated control; only rare minor slips.",
  8:"A wide range used fluently and flexibly for precise meaning; less common words used skilfully, with occasional errors in word choice or collocation.",
  7:"Enough range for flexibility and some precision; uses less common words with awareness of style and collocation; occasional errors in choice, spelling or word form.",
  6:"An adequate range for the task; tries less common words with some inaccuracy; spelling or word-form errors do not stop communication.",
  5:"A limited range, just adequate for the task; noticeable spelling or word-form errors that may cause some difficulty for the reader.",
  4:"Basic vocabulary, often repeated or used inappropriately; weak control of spelling and word formation; errors may strain the reader.",
  3:"A very limited range of words with very little control; errors can seriously distort the message."}},
 gra:{name:"Grammatical Range and Accuracy",short:"Grammar",d:{
  9:"A wide range of structures used with full flexibility and accuracy; only rare minor slips.",
  8:"A wide range of structures; most sentences are error-free, with only very occasional errors or inappropriacies.",
  7:"A variety of complex structures; frequent error-free sentences; good control of grammar and punctuation, with a few errors.",
  6:"A mix of simple and complex sentences; some grammar and punctuation errors, which rarely reduce communication.",
  5:"A limited range; complex sentences are attempted but are less accurate than simple ones; frequent errors may cause some difficulty.",
  4:"A very limited range with rare subordinate clauses; some accurate structures but errors dominate and punctuation is often faulty.",
  3:"Sentence forms are attempted, but grammar and punctuation errors dominate and distort the meaning."}},
 fc:{name:"Fluency and Coherence",short:"Fluency",d:{
  9:"Speaks fluently with only rare repetition or self-correction; any hesitation is about content; topics are fully and coherently developed.",
  8:"Fluent, with only occasional repetition or self-correction; hesitation is usually to find ideas; develops topics coherently and appropriately.",
  7:"Speaks at length without noticeable effort or loss of coherence; some language-related hesitation or repetition; uses a range of connectives flexibly.",
  6:"Willing to speak at length, but may lose coherence through repetition, self-correction or hesitation; uses a range of connectives, not always appropriately.",
  5:"Usually keeps going but relies on repetition, self-correction or slow speech; overuses some connectives; simple speech is fluent, complex ideas cause problems.",
  4:"Cannot answer without noticeable pauses; may speak slowly with frequent repetition; links simple sentences with repetitive connectives; coherence breaks down.",
  3:"Long pauses; limited ability to link simple sentences; gives only simple answers and often cannot convey the basic message."}},
 slr:{name:"Lexical Resource",short:"Vocabulary",d:{
  9:"Full flexibility and precision on every topic; uses idiomatic language naturally and accurately.",
  8:"A wide resource used readily and flexibly for precise meaning; less common and idiomatic words used skilfully, with occasional slips; paraphrases well.",
  7:"Uses vocabulary flexibly across a variety of topics; some less common and idiomatic words, with awareness of style and collocation and some poor choices; paraphrases well.",
  6:"Enough vocabulary to discuss topics at length and make meaning clear despite some unsuitable choices; generally paraphrases successfully.",
  5:"Manages familiar and unfamiliar topics with limited flexibility; tries to paraphrase, with mixed success.",
  4:"Can talk about familiar topics but only conveys basic meaning on unfamiliar ones; frequent word-choice errors; rarely paraphrases.",
  3:"Simple vocabulary for personal information; not enough for less familiar topics."}},
 sgra:{name:"Grammatical Range and Accuracy",short:"Grammar",d:{
  9:"A full range of structures used naturally and appropriately; consistently accurate apart from slips a native speaker might make.",
  8:"A wide range of structures used flexibly; most sentences error-free, with only occasional inappropriacies or non-systematic errors.",
  7:"A range of complex structures with some flexibility; frequent error-free sentences, though some errors persist.",
  6:"A mix of simple and complex structures with limited flexibility; frequent mistakes in complex structures, which rarely cause comprehension problems.",
  5:"Basic sentence forms with reasonable accuracy; a limited range of complex structures, which usually contain errors.",
  4:"Basic sentence forms and some correct simple sentences; subordinate structures are rare; errors are frequent.",
  3:"Tries basic sentence forms with limited success or relies on memorised phrases; many errors."}},
 p:{name:"Pronunciation",short:"Pronunciation",d:{
  9:"Uses the full range of pronunciation features with precision and subtlety; effortless to understand throughout.",
  8:"A wide range of features used flexibly with only occasional lapses; easy to understand; first-language accent has minimal effect.",
  7:"Shows all the positive features of band 6 and some, but not all, of band 8.",
  6:"A range of features with mixed control; some effective stress and intonation; generally understood, though mispronunciation sometimes reduces clarity.",
  5:"Shows all the positive features of band 4 and some, but not all, of band 6.",
  4:"A limited range of features with frequent lapses; mispronunciations cause some difficulty for the listener.",
  3:"Shows some features of band 2 and some, but not all, of band 4."}}
};
const W1C=["ta","cc","lr","gra"],W2C=["tr","cc","lr","gra"],SPC=["fc","slr","sgra","p"];
/* Writing and Speaking bands: average of the criteria, rounded down to the nearest half band. */
const floorHalf=x=>Math.floor(x*2+1e-9)/2;
const descFor=(c,b)=>{const r=RUBRIC[c];if(!r)return "";const k=Math.max(3,Math.min(9,Math.round(+b)));return +b<3?"Very limited or no relevant language; well below band 3.":r.d[k]};
const rubricText=cs=>cs.map(c=>`${RUBRIC[c].name}:\n`+[9,8,7,6,5,4,3].map(b=>`  Band ${b}: ${RUBRIC[c].d[b]}`).join("\n")).join("\n\n");
