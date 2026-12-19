/* Everything you can click in the two rooms.
   Philosopher quotes: James Legge's translations, checked word for word against the full texts in data/.
   Chapter numbers follow Legge. Each panel's HTML is written by me (Joshua) unless it's in quotation marks. */

window.CONTENT = {

/* ======================= THE RESTAURANT ======================= */

cat: {
  room: "restaurant", title: "The waving lucky cat", kicker: "On the counter",
  html: `
  <p class="big-line">Surprise: I'm not Chinese either.</p>
  <p>Almost every Chinese takeout counter in America has one of these: a white cat waving a paw and holding a gold coin. It's called a <b>maneki-neko</b> (招き猫, "beckoning cat"), and it's <b>Japanese</b>. Most stories trace it to Edo-period Japan (1603–1868), around Tokyo, and one of its earliest written records is from 1852.</p>
  <p>It got to American Chinese restaurants by a route a lot like the fortune cookie's, and people now call it the "Chinese lucky cat" for the same reason: it sits in a Chinese restaurant, so it must be Chinese.</p>
  <div class="aside"><b>Why it matters for this project:</b> the cat and the cookie are both Japanese things that Americans read as "Chinese." The restaurant is a kind of packaging that makes everything inside it look like one culture.</div>
  <p class="src">Sources: National Geographic, "The fascinating history behind the popular waving lucky cat"; The Conversation, "What is the story of maneki-neko?"</p>`
},

calendar: {
  room: "restaurant", title: "The history wall", kicker: "Photos by the counter",
  html: `
  <p class="big-line">The "Chinese" cookie was Japanese first.</p>
  <ol class="timeline">
    <li><b>Kyoto, 1870s.</b> Japanese bakers make <i>tsujiura senbei</i>, folded crackers with a fortune tucked in the fold, larger and darker than today's cookie and flavored with sesame and miso. Researcher Yasuko Nakamachi found one in an 1878 book illustration of a bakery. They're still sold near Fushimi Inari shrine.</li>
    <li><b>San Francisco, 1906.</b> Suyeichi Okamura opens the Benkyodo confectionery and bakes cookies for Makoto Hagiwara's Japanese Tea Garden in Golden Gate Park. Before the war they're often called "fortune tea cakes." The Japanese version never had lucky numbers.</li>
    <li class="dark"><b>1942.</b> More than 100,000 Japanese Americans are forced into incarceration camps, including the families who made the cookies. Chinese American manufacturers take over, and servicemen who eat at Chinese restaurants carry the habit home. <b>This is the moment the cookie becomes "Chinese."</b></li>
    <li><b>1983.</b> San Francisco's Court of Historical Review, a mock court, holds a trial over who invented it: Hagiwara in San Francisco, or David Jung of the Hong Kong Noodle Company in Los Angeles. Judge Daniel M. Hanlon rules for San Francisco.</li>
    <li><b>1989–1992.</b> Fortune cookies are sold in Hong Kong as "genuine American fortune cookies." When Wonton Food tries mainland China in 1992, it gives up because they're seen as too American.</li>
  </ol>
  <p class="src">Sources: Lee, <i>The Fortune Cookie Chronicles</i> (2008) and "Solving a Riddle Wrapped in a Mystery Inside a Cookie" (NYT, 2008); KQED; Smithsonian Asian Pacific American Center; American Heritage.</p>`
},

kitchen: {
  room: "restaurant", title: "The back office", kicker: "Through the kitchen door", wide: true,
  html: `
  <p class="big-line">Who writes the "ancient wisdom"?</p>
  <p>About 3 billion fortune cookies are made every year, mostly for the United States. The biggest maker, Wonton Food in Brooklyn, turns out about 4.5 million a day. For about 30 years, most of its fortunes were written by <b>Donald Lau</b>, the company's chief financial officer, who found ideas on the subway, in the newspaper and in everyday life.</p>
  <p>So the "ancient Chinese wisdom" in your cookie was most likely written in New York by a finance officer. To see what that wisdom actually says, I collected a public set of real fortunes and read every one.</p>
  <h3>The fortune drawer: 244 real fortunes</h3>
  <p class="small">From github.com/reggi/fortune-cookie: 250 fortunes, 244 after removing duplicates, copied exactly, typos included. Filter them, then tap any slip to read it.</p>
  <div id="wall-mount"></div>
  <p class="src">Sources: Lee, <i>The Fortune Cookie Chronicles</i>; reporting on Wonton Food; dataset: reggi, "fortune-cookies.txt," GitHub.</p>`
},

menu: {
  room: "restaurant", title: "Today's menu: the analysis", kicker: "The board above the counter", wide: true, menu: true,
  html: `<div id="menu-mount"></div>`
},

register: {
  room: "restaurant", title: "Your receipt", kicker: "The register", receipt: true,
  html: `<div id="receipt-mount"></div>`
},

/* ---- the philosophers' table ---- */
table: {
  room: "restaurant", title: "Table for two", kicker: "Confucius and Lao Zi are having dinner", dialog: true,
  intro: `An old story, told by the historian Sima Qian, says Confucius once visited Lao Zi to ask him about ritual. Tonight they're meeting again, over takeout. Hand them a fortune and see what they say. <span class="note-inline">Every line they speak is a real passage in Legge's translation. The dinner is imagined.</span>`,
  rounds: [
    { fortune: "You will be unusually successful in business.",
      kong: { q: "The mind of the superior man is conversant with righteousness; the mind of the mean man is conversant with gain.", ref: "Analects IV.16" },
      lao:  { q: "There is no guilt greater than to sanction ambition; no calamity greater than to be discontented with one's lot; no fault greater than the wish to be getting.", ref: "Daodejing 46" },
      note: "Yin and Miike found that fortunes define \"fortune\" mostly as money, prosperity and romance. Both philosophers point the other way: Confucius toward what's right, Lao Zi toward wanting less." },
    { fortune: "Your talents will be recognized and suitably rewarded.",
      kong: { q: "I will not be afflicted at men's not knowing me; I will be afflicted that I do not know men.", ref: "Analects I.16" },
      lao:  { q: "He who vaunts himself does not find his merit acknowledged; he who is self-conceited has no superiority allowed to him.", ref: "Daodejing 24" },
      note: "The fortune promises recognition. Confucius says not to care about it, and Lao Zi says chasing it is exactly what keeps it away." },
    { fortune: "He who hurries cannot walk with dignity.",
      kong: { q: "Do not be desirous to have things done quickly; do not look at small advantages. Desire to have things done quickly prevents their being done thoroughly.", ref: "Analects XIII.17" },
      lao:  { q: "He who stands on his tiptoes does not stand firm; he who stretches his legs does not walk (easily).", ref: "Daodejing 24" },
      note: "The closest match in the whole dataset. But Confucius said his line to Tsze-hsia, who had just become governor of a town and asked about government. It's advice on running a city, not on walking." },
    { fortune: "Genius is one percent inspiration and ninety-nine percent perspiration.",
      kong: { q: "Learning without thought is labour lost; thought without learning is perilous.", ref: "Analects II.15" },
      lao:  { q: "He who devotes himself to learning (seeks) from day to day to increase (his knowledge); he who devotes himself to the Tao (seeks) from day to day to diminish (his doing).", ref: "Daodejing 48" },
      note: "This \"ancient wisdom\" is usually credited to Thomas Edison. Confucius would balance the hard work with thinking. Lao Zi would ask why you're working so hard at all." },
    { fortune: "Your luck has been completely changed today.",
      kong: { q: "With coarse rice to eat, with water to drink, and my bended arm for a pillow;—I have still joy in the midst of these things. Riches and honours acquired by unrighteousness, are to me as a floating cloud.", ref: "Analects VII.15" },
      lao:  { q: "Misery!—happiness is to be found by its side! Happiness!—misery lurks beneath it! Who knows what either will come to in the end?", ref: "Daodejing 58" },
      note: "A fortune predicts that your luck will change. Lao Zi says good and bad luck are always turning into each other, and Confucius says his joy never depended on luck in the first place." },
    { fortune: "Wise man seldom talks.",
      kong: { q: "The superior man wishes to be slow in his speech and earnest in his conduct.", ref: "Analects IV.24" },
      lao:  { q: "He who knows (the Tao) does not (care to) speak (about it); he who is (ever ready to) speak about it does not know it.", ref: "Daodejing 56" },
      note: "For once, they almost agree with the cookie. But notice the cookie's grammar: dropping \"a\" or \"the\" imitates broken English, a stereotype of how Chinese people talk. The real texts say it in full sentences." }
  ]
},

painting: {
  room: "restaurant", title: "The painting", kicker: "On the wall", portal: "study",
  html: `<p>An ink landscape of misty mountains and a pine, the kind that hangs in a lot of takeout restaurants to make them look "ancient." Step through it to find out what's actually behind the decor.</p>`
},

/* ======================= THE PHILOSOPHER'S STUDY ======================= */

shelf: {
  room: "study", title: "The bamboo library", kicker: "Bundles of bamboo slips", wide: true, scholar: true,
  html: `
  <p class="big-line">Read the quiz passages in full.</p>
  <p>Early Chinese books were written on narrow strips of bamboo, bound together with cord, and read top to bottom, right to left. Each bundle here is one passage from the quiz, with the original Chinese, pinyin and the full passage, so you can see what the short version leaves out.</p>
  <div id="library-mount"></div>`
},

desk: {
  room: "study", title: "The writing desk", kicker: "Brush, ink stone and paper", scholar: true,
  html: `
  <p class="big-line">Ideas the fortunes never mention.</p>
  <p>I counted how often the central ideas of the two texts appear in Legge's translations, then searched the 244 fortunes for them.</p>
  <dl class="terms">
    <div><dt><span lang="zh-Hant">君子</span>junzi</dt><dd>The "superior man," Confucius's ideal of a cultivated person. <b>83</b> times in the <i>Analects</i>. <b>0</b> in the fortunes.</dd></div>
    <div><dt><span lang="zh-Hant">德</span>de</dt><dd>Virtue, or moral power. <b>150</b> uses of "virtue" or "virtuous" in the <i>Analects</i>. <b>2</b> in the fortunes, both in passing.</dd></div>
    <div><dt><span lang="zh-Hant">禮</span>li</dt><dd>Ritual and propriety, the forms that hold a family and a state together. <b>69</b> times in the <i>Analects</i>. <b>0</b> in the fortunes.</dd></div>
    <div><dt><span lang="zh-Hant">道</span>Dao</dt><dd>The Way, the natural order behind everything. <b>99</b> times in the <i>Daodejing</i>. <b>1</b> in the fortunes.</dd></div>
    <div><dt><span lang="zh-Hant">無為</span>wuwei</dt><dd>Acting without forcing. The heart of the <i>Daodejing</i>, and the opposite of a fortune's "go get it."</dd></div>
    <div><dt><span lang="zh-Hant">政</span>zheng</dt><dd>Government. Rulers, princes and states come up about 7 times per 1,000 words in both texts, and <b>0</b> times in the fortunes.</dd></div>
  </dl>
  <div class="aside">Both books were written for people responsible for others: rulers, officials, teachers, students. Fortunes are written for one person, about their own day.</div>`
},

scroll: {
  room: "study", title: "The hanging scroll", kicker: "Daodejing, chapter 64", scholar: true, wide: true,
  html: `
  <p class="big-line">The most famous "fortune" in context.</p>
  <div class="spread">
    <div class="page">
      <p class="pghead">Tao Teh King, chapter 64 (Legge, 1891)</p>
      <p>That which is at rest is easily kept hold of; before a thing has given indications of its presence, it is easy to take measures against it; that which is brittle is easily broken; that which is very small is easily dispersed. Action should be taken before a thing has made its appearance; order should be secured before disorder has begun.</p>
      <p>The tree which fills the arms grew from the tiniest sprout; the tower of nine storeys rose from a (small) heap of earth; <mark>the journey of a thousand li commenced with a single step.</mark></p>
      <p>He who acts (with an ulterior purpose) does harm; he who takes hold of a thing (in the same way) loses his hold. The sage does not act (so), and therefore does no harm; he does not lay hold (so), and therefore does not lose his hold.</p>
    </div>
    <div class="page">
      <p class="pghead">As a fortune</p>
      <div class="mini-slip">The journey of a thousand li commenced with a single step.</div>
      <p>On its own, the line sounds like motivation: start your dream today. In the chapter, it's one of three examples (a tree, a tower, a journey) of why the sage deals with trouble <em>before</em> it grows, and why forcing things backfires. It isn't about ambition at all.</p>
      <p>This is the pattern I found everywhere: fortunes keep the <em>sound</em> of the classics and drop the context, meaning who is speaking, to whom, and about what kind of life.</p>
    </div>
  </div>`
},

pine: {
  room: "study", title: "The pine by the window", kicker: "Analects IX.27", scholar: true,
  html: `
  <blockquote class="quote">“When the year becomes cold, then we know how the pine and the cypress are the last to lose their leaves.”</blockquote>
  <p lang="zh-Hant" class="zh-line">歲寒,然後知松柏之後彫也。</p>
  <p>Confucius uses the evergreen as a picture of character: you only learn who stays upright when times are hard.</p>
  <p>Nature images like this are the most common thing fortune writers borrow to sound ancient: rivers, mountains, seeds, roads. In the classics, the image always points to a person and how they should live. In fortunes, it usually points to your luck.</p>`
},

ox: {
  room: "study", title: "The ox", kicker: "Lao Zi's ride", scholar: true,
  html: `
  <p class="big-line">Who was Lao Zi?</p>
  <p>Nobody knows for sure. The historian Sima Qian, writing around 100 BCE, says Lao Zi was a record keeper at the Zhou court. When he saw the dynasty declining, he left for the west. At the border pass, the guard begged him to write down his teachings first, and he left behind a book of about five thousand characters, the <i>Daodejing</i>. Later legend adds that he rode away on an ox.</p>
  <p>Scholars today think the <i>Daodejing</i> probably grew over time and had more than one author. Either way, it's a book about rulers and the Way, written in short, strange, poetic lines. That poetry is part of why it's so easy to cut into fortune-sized pieces.</p>`
},

vessel: {
  room: "study", title: "The bronze vessel", kicker: "A ritual ding", scholar: true,
  html: `
  <p class="big-line">Who was Confucius?</p>
  <p>Kongzi (孔子, "Master Kong"), or Confucius (551–479 BCE), believed the early Zhou dynasty had been a golden age, held together by <b>li</b> (禮): the rites and rituals, from great state ceremonies down to how you greet your parents. Bronze vessels like this one held offerings in those rituals.</p>
  <p>The <i>Analects</i> (論語, Lunyu) is a record of his teachings put together by his students after his death. Most passages are conversations: "The Master said…", answering a specific student, often about government. That's why a single line pulled out of the <i>Analects</i> loses so much. It was always an answer to someone.</p>`
},

gate: {
  room: "study", title: "The moon gate", kicker: "Back to the restaurant", portal: "restaurant",
  html: `<p>Head back through the gate to the takeout restaurant.</p>`
}
};

/* About & sources (the ? button) */
window.ABOUT = `
  <p class="big-line">Confucius or Cookie?</p>
  <p>A final project for CHIN 3400 by Joshua Wang. My question: <b>how do fortune cookie messages compare to the actual teachings of Confucius and Lao Zi, and what do the differences reveal about how Americans have imagined and repackaged "Chinese wisdom"?</b></p>
  <p>Explore the restaurant: reach into the takeout box for the quiz, read the menu board for the analysis, check the history wall and the back office, and sit in on dinner with Confucius and Lao Zi. Then step through the painting into the philosopher's study to read the real texts. The register prints your receipt and my conclusions.</p>
  <h3>Sources</h3>
  <ul class="cited">
    <li>Confucius. <i>Analects</i>. Translated by James Legge, Standard Ebooks, standardebooks.org. Based on Project Gutenberg eBook #3330.</li>
    <li>Laozi. <i>Tao Te Ching</i>. Translated by James Legge, 1891, Standard Ebooks, standardebooks.org. Also Project Gutenberg eBook #216.</li>
    <li>Lee, Jennifer 8. <i>The Fortune Cookie Chronicles: Adventures in the World of Chinese Food</i>. Twelve, 2008.</li>
    <li>Lee, Jennifer 8. "Solving a Riddle Wrapped in a Mystery Inside a Cookie." <i>The New York Times</i>, 16 Jan. 2008.</li>
    <li>Yin, Jing, and Yoshitaka Miike. "A Textual Analysis of Fortune Cookie Sayings: How Chinese Are They?" <i>Howard Journal of Communications</i>, vol. 19, no. 1, 2008, pp. 18–43, doi:10.1080/10646170701801987.</li>
    <li>reggi. "fortune-cookies.txt." <i>fortune-cookie</i>, GitHub, github.com/reggi/fortune-cookie.</li>
    <li>"Unwrapping the California Origins of the Fortune Cookie." <i>KQED</i>, kqed.org/news/11742748.</li>
    <li>"Collections: Fortune Cookie Mold." Smithsonian Asian Pacific American Center, apa.si.edu.</li>
    <li>"Who Invented the Fortune Cookie?" <i>American Heritage</i>, americanheritage.com.</li>
    <li>"The fascinating history behind the popular waving lucky cat." <i>National Geographic</i>, nationalgeographic.com.</li>
  </ul>
  <h3>How I used AI</h3>
  <p>I used AI to do the first sort of all 244 fortunes into Yin and Miike's four types, which I then corrected by hand (about 40 changes). I also used it to write a script that counts word patterns in the fortunes and in the full Legge translations, to find passages that sound like fortunes, and to help build this 3D site. A script checked every quote word for word against the full texts. The philosophers' dinner is imagined, but every line they speak is a real passage. The "if it were a fortune" lines in the quiz are my own rewrites.</p>`;
