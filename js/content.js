/* Everything you can click in the two rooms.
   Philosopher quotes: James Legge's translations, checked word for word against the full texts in data/.
   Chapter numbers follow Legge. */

window.CONTENT = {

/* ======================= THE RESTAURANT ======================= */

cat: {
  room: "restaurant", title: "The waving lucky cat", kicker: "On the counter",
  html: `
  <p class="big-line">Plot twist: I'm not Chinese either.</p>
  <p>Almost every takeout counter in America has one of these, a white cat waving its paw and holding a gold coin. It's called a <b>maneki-neko</b> (招き猫, "beckoning cat"), and it's <b>Japanese</b>. Most stories trace it to Edo-period Japan (1603–1868), around Tokyo.</p>
  <p>Because it's so common in Chinese restaurants and Chinatowns, a lot of people call it the "Chinese lucky cat." Same story as the fortune cookie: it sits in a Chinese restaurant, so people assume it's Chinese.</p>
  <div class="aside"><b>Why it matters for this project:</b> the cat and the cookie are both Japanese things that Americans read as Chinese. The restaurant works like packaging that makes everything inside it look like one culture.</div>
  <p class="src">Sources: National Geographic, "The fascinating history behind the popular waving lucky cat"; "Lucky cat," Wikipedia.</p>`
},

bamboo: {
  room: "restaurant", title: "Lucky bamboo", kicker: "By the counter",
  html: `
  <p class="big-line">It's not bamboo, and it's not from China.</p>
  <p>"Lucky bamboo" is sold everywhere as a feng shui good-luck plant, and you'll see it in a lot of Chinese restaurants. But it's actually <i>Dracaena sanderiana</i>, a plant that isn't bamboo at all and comes from Central Africa.</p>
  <p>It's a small example of the same thing this whole project is about: something gets a "Chinese" label because of where it's displayed and how it's marketed, not where it actually comes from.</p>`
},

gumball: { room: "restaurant", title: "Fortune machine", kicker: "Next to the painting", special: "gumball" },

calendar: {
  room: "restaurant", title: "The history wall", kicker: "Photos by the counter",
  html: `
  <p class="big-line">The "Chinese" cookie was Japanese first.</p>
  <ol class="timeline">
    <li><b>Kyoto, 1870s.</b> Japanese bakers make <i>tsujiura senbei</i>, folded crackers with a fortune tucked in the fold. They're bigger and darker than today's cookie and taste like sesame and miso instead of vanilla. Researcher Yasuko Nakamachi found one in an 1878 book illustration of a bakery, and they're still sold near Fushimi Inari shrine.</li>
    <li><b>San Francisco, 1906.</b> Suyeichi Okamura opens the Benkyodo bakery and makes cookies for Makoto Hagiwara's Japanese Tea Garden in Golden Gate Park. Back then they're often called "fortune tea cakes," and the Japanese version never had lucky numbers.</li>
    <li><b>1942.</b> More than 100,000 Japanese Americans are forced into incarceration camps, including the families who made the cookies. Chinese American companies take over, and soldiers who eat at Chinese restaurants bring the habit home. <b>This is when the cookie becomes "Chinese."</b></li>
    <li><b>1983.</b> San Francisco's Court of Historical Review, a mock court, holds a trial over who invented it: Hagiwara in San Francisco, or David Jung of the Hong Kong Noodle Company in Los Angeles. Judge Daniel M. Hanlon rules for San Francisco.</li>
    <li><b>1989–1992.</b> Fortune cookies get sold in Hong Kong as "genuine American fortune cookies." When Wonton Food tries mainland China in 1992, it gives up because they're seen as too American.</li>
  </ol>
  <p class="src">Sources: Lee, <i>The Fortune Cookie Chronicles</i> (2008) and "Solving a Riddle Wrapped in a Mystery Inside a Cookie" (NYT, 2008); KQED; Smithsonian Asian Pacific American Center; American Heritage.</p>`
},

kitchen: {
  room: "restaurant", title: "The back office", kicker: "Through the kitchen door", wide: true,
  html: `
  <p class="big-line">So who actually writes the "ancient wisdom"?</p>
  <p>About 3 billion fortune cookies are made every year, mostly for the U.S. The biggest maker, Wonton Food in Brooklyn, makes about 4.5 million a day. For around 30 years, most of its fortunes were written by <b>Donald Lau</b>, the company's chief financial officer, who got ideas on the subway, in the newspaper and from everyday life.</p>
  <p>So the "ancient Chinese wisdom" in your cookie was most likely written in New York by a finance guy. To see what that wisdom actually says, I went through a public collection of real fortunes, one by one.</p>
  <h3>The fortune drawer: 244 real fortunes</h3>
  <p class="small">Tap any slip to read it.</p>
  <div id="wall-mount"></div>
  <p class="src">Sources: Lee, <i>The Fortune Cookie Chronicles</i>; reporting on Wonton Food; dataset: reggi, "fortune-cookies.txt," GitHub.</p>`
},

menu: { room: "restaurant", title: "Today's menu", kicker: "The board above the counter", wide: true, menu: true, html: `<div id="menu-mount"></div>` },

register: { room: "restaurant", title: "Your receipt", kicker: "The register", receipt: true, html: `<div id="receipt-mount"></div>` },

/* ---- the philosophers' table ---- */
table: {
  room: "restaurant", title: "Table for two", kicker: "Confucius and Lao Zi are having dinner", dialog: true,
  intro: `There's an old story, told by the historian Sima Qian, that Confucius once went to visit Lao Zi to ask him about ritual. Tonight they're meeting again, over takeout. Hand them a fortune and see what they think.`,
  disclaimer: `The dinner is made up, but everything they say is a real passage from Legge's translation.`,
  rounds: [
    { fortune: "You will be unusually successful in business.",
      kong: { q: "The mind of the superior man is conversant with righteousness; the mind of the mean man is conversant with gain.", ref: "Analects IV.16" },
      lao:  { q: "There is no guilt greater than to sanction ambition; no calamity greater than to be discontented with one's lot; no fault greater than the wish to be getting.", ref: "Daodejing 46" },
      note: "Yin and Miike found that fortunes mostly define \"fortune\" as money, success and romance. Both philosophers point the other way: Confucius toward doing what's right, Lao Zi toward wanting less." },
    { fortune: "Your talents will be recognized and suitably rewarded.",
      kong: { q: "I will not be afflicted at men's not knowing me; I will be afflicted that I do not know men.", ref: "Analects I.16" },
      lao:  { q: "He who vaunts himself does not find his merit acknowledged; he who is self-conceited has no superiority allowed to him.", ref: "Daodejing 24" },
      note: "The fortune promises recognition. Confucius says don't worry about it, and Lao Zi says chasing it is exactly what keeps it away." },
    { fortune: "He who hurries cannot walk with dignity.",
      kong: { q: "Do not be desirous to have things done quickly; do not look at small advantages. Desire to have things done quickly prevents their being done thoroughly.", ref: "Analects XIII.17" },
      lao:  { q: "He who stands on his tiptoes does not stand firm; he who stretches his legs does not walk (easily).", ref: "Daodejing 24" },
      note: "The closest match in the whole dataset. But Confucius said this to Tsze-hsia, who had just become governor of a town and asked how to govern. It's advice about running a city, not about walking." },
    { fortune: "Genius is one percent inspiration and ninety-nine percent perspiration.",
      kong: { q: "Learning without thought is labour lost; thought without learning is perilous.", ref: "Analects II.15" },
      lao:  { q: "He who devotes himself to learning (seeks) from day to day to increase (his knowledge); he who devotes himself to the Tao (seeks) from day to day to diminish (his doing).", ref: "Daodejing 48" },
      note: "This \"ancient wisdom\" is usually credited to Thomas Edison. Confucius would balance hard work with actually thinking. Lao Zi would ask why you're working so hard in the first place." },
    { fortune: "Your luck has been completely changed today.",
      kong: { q: "With coarse rice to eat, with water to drink, and my bended arm for a pillow;—I have still joy in the midst of these things. Riches and honours acquired by unrighteousness, are to me as a floating cloud.", ref: "Analects VII.15" },
      lao:  { q: "Misery!—happiness is to be found by its side! Happiness!—misery lurks beneath it! Who knows what either will come to in the end?", ref: "Daodejing 58" },
      note: "The fortune says your luck is about to change. Lao Zi says good and bad luck are always turning into each other, and Confucius says his happiness never depended on luck anyway." },
    { fortune: "Wise man seldom talks.",
      kong: { q: "The superior man wishes to be slow in his speech and earnest in his conduct.", ref: "Analects IV.24" },
      lao:  { q: "He who knows (the Tao) does not (care to) speak (about it); he who is (ever ready to) speak about it does not know it.", ref: "Daodejing 56" },
      note: "For once they kind of agree with the cookie. But look at the cookie's grammar: leaving out \"a\" or \"the\" imitates broken English, a stereotype of how Chinese people talk. The real texts say it in full sentences." }
  ]
},

painting: { room: "restaurant", title: "The painting", kicker: "On the wall", portal: "study" },

/* ======================= THE PHILOSOPHER'S STUDY ======================= */

shelf: {
  room: "study", title: "The bamboo library", kicker: "Bundles of bamboo slips", wide: true, scholar: true,
  html: `
  <p class="big-line">The quiz passages, in full.</p>
  <p>Early Chinese books were written on thin strips of bamboo tied together with cord, read top to bottom and right to left. Each bundle is one passage from the quiz. Open one to see the Chinese, the pinyin, the full passage, and the real fortune that comes closest to it.</p>
  <div id="library-mount"></div>`
},

desk: {
  room: "study", title: "The writing desk", kicker: "Brush, ink stone and paper", scholar: true,
  html: `
  <p class="big-line">Big ideas the fortunes never mention.</p>
  <p>I counted how often the main ideas of each book show up in Legge's translations, then searched all 244 fortunes for them.</p>
  <dl class="terms">
    <div><dt><span lang="zh-Hant">君子</span>junzi</dt><dd>The "superior man," Confucius's ideal person. <b>83</b> times in the <i>Analects</i>. <b>0</b> in the fortunes.</dd></div>
    <div><dt><span lang="zh-Hant">德</span>de</dt><dd>Virtue, or moral power. <b>150</b> uses of "virtue" or "virtuous" in the <i>Analects</i>. <b>2</b> in the fortunes, both in passing.</dd></div>
    <div><dt><span lang="zh-Hant">禮</span>li</dt><dd>Ritual and propriety, the forms that hold a family and a state together. <b>69</b> times in the <i>Analects</i>. <b>0</b> in the fortunes.</dd></div>
    <div><dt><span lang="zh-Hant">道</span>Dao</dt><dd>The Way, the natural order behind everything. <b>99</b> times in the <i>Daodejing</i>. <b>1</b> in the fortunes.</dd></div>
    <div><dt><span lang="zh-Hant">無為</span>wuwei</dt><dd>Acting without forcing things. It's the heart of the <i>Daodejing</i>, and the opposite of a fortune's "go get it."</dd></div>
    <div><dt><span lang="zh-Hant">政</span>zheng</dt><dd>Government. Rulers, princes and states come up about 7 times per 1,000 words in both books, and <b>0</b> times in the fortunes.</dd></div>
  </dl>
  <div class="aside">Both books were written for people responsible for others: rulers, officials, teachers and students. Fortunes are written for one person and their day.</div>`
},

scroll: {
  room: "study", title: "The hanging scroll", kicker: "Daodejing, chapter 64", scholar: true, wide: true,
  html: `
  <p class="big-line">The most famous "fortune," back in context.</p>
  <div class="spread">
    <div class="page">
      <p class="pghead">Tao Teh King, chapter 64 (Legge, 1891)</p>
      <p>That which is at rest is easily kept hold of; before a thing has given indications of its presence, it is easy to take measures against it; that which is brittle is easily broken; that which is very small is easily dispersed. Action should be taken before a thing has made its appearance; order should be secured before disorder has begun.</p>
      <p>The tree which fills the arms grew from the tiniest sprout; the tower of nine storeys rose from a (small) heap of earth; <b>the journey of a thousand li commenced with a single step.</b></p>
      <p>He who acts (with an ulterior purpose) does harm; he who takes hold of a thing (in the same way) loses his hold. The sage does not act (so), and therefore does no harm; he does not lay hold (so), and therefore does not lose his hold.</p>
    </div>
    <div class="page">
      <p class="pghead">As a fortune</p>
      <div class="mini-slip">The journey of a thousand li commenced with a single step.</div>
      <p>On its own, the line sounds like motivation: start chasing your dream today. In the chapter, it's one of three examples (a tree, a tower, a journey) of why the sage deals with trouble <b>before</b> it grows, and why forcing things backfires. It's not about ambition at all.</p>
      <p>I saw this pattern over and over: fortunes keep the sound of the classics and drop the context, meaning who's talking, who they're talking to, and what kind of life they're talking about.</p>
    </div>
  </div>`
},

pine: {
  room: "study", title: "The pine by the window", kicker: "Analects IX.27", scholar: true,
  html: `
  <blockquote class="quote">“When the year becomes cold, then we know how the pine and the cypress are the last to lose their leaves.”</blockquote>
  <p lang="zh-Hant" class="zh-line">歲寒,然後知松柏之後彫也。</p>
  <p>Confucius uses the evergreen as a picture of character: you only find out who stays upright when times get hard.</p>
  <p>Nature images like this (rivers, mountains, seeds, roads) are what fortune writers borrow most to sound ancient. In the classics, the image always points to a person and how they should live. In fortunes, it usually points to your luck.</p>`
},

legge: {
  room: "study", title: "James Legge's books", kicker: "A stack of Victorian translations", scholar: true,
  html: `
  <p class="big-line">The man who gave Confucius his "fortune cookie voice."</p>
  <p>James Legge (1815–1897) was a Scottish missionary who spent decades in Hong Kong and translated the Chinese classics into English, working with the Chinese scholar Wang Tao. His <i>Analects</i> came out in 1861, and his <i>Tao Teh King</i> in 1891. Later he became Oxford's first professor of Chinese.</p>
  <p>For a long time, his translations were how English readers met Confucius and Lao Zi, and they're the ones used all over this site. His English is old-fashioned and formal: "He who…," "the superior man," and lots of words he adds in parentheses.</p>
  <div class="trio scholar-trio"><div><b>49</b><span>"He who" in Legge's <i>Daodejing</i></span></div><div><b>16</b><span>"He who" in Legge's <i>Analects</i></span></div><div><b>2</b><span>"He who" in all 244 fortunes</span></div></div>
  <p>That's the twist. The "Confucius say" voice people joke about doesn't come from Chinese, and barely shows up in actual fortunes. It comes from Victorian English translations like these.</p>`
},

ox: {
  room: "study", title: "The ox", kicker: "Lao Zi's ride", scholar: true,
  html: `
  <p class="big-line">Who was Lao Zi?</p>
  <p>Honestly, nobody knows for sure. The historian Sima Qian, writing around 100 BCE, says Lao Zi kept records at the Zhou court. When he saw the dynasty falling apart, he headed west. At the border pass, the guard begged him to write down what he knew first, so he left behind a book of about five thousand characters, the <i>Daodejing</i>. Later legends say he rode off on an ox.</p>
  <p>Scholars today think the <i>Daodejing</i> probably grew over time and had more than one author. Either way, it's a book about rulers and the Way, written in short, strange, poetic lines, which is part of why it's so easy to chop into fortune-sized pieces.</p>`
},

vessel: {
  room: "study", title: "The bronze vessel", kicker: "A ritual ding", scholar: true,
  html: `
  <p class="big-line">Who was Confucius?</p>
  <p>Kongzi (孔子, "Master Kong"), or Confucius (551–479 BCE), thought the early Zhou dynasty had been a golden age, held together by <b>li</b> (禮): rites and rituals, from big state ceremonies down to how you greet your parents. Bronze vessels like this one held offerings in those rituals.</p>
  <p>The <i>Analects</i> (論語, Lunyu) is a record of his teachings put together by his students after he died. Most passages are conversations, "The Master said…," answering a specific student, often about government. That's why a single line pulled out of it loses so much: it was always an answer to someone.</p>`
},

gate: { room: "study", title: "The moon gate", kicker: "Back to the restaurant", portal: "restaurant" }
};

/* About & sources (the ? button) */
window.ABOUT = `
  <p class="big-line">Confucius or Cookie?</p>
  <p>My final project for CHIN 3400. The question I wanted to answer: <b>how do fortune cookie messages compare to what Confucius and Lao Zi actually taught, and what do the differences say about how Americans have imagined and repackaged "Chinese wisdom"?</b></p>
  <p>Look around the restaurant: reach into the takeout box for the quiz, read the menu board for the numbers, check the history wall and the back office, try the fortune machine, and sit in on dinner with Confucius and Lao Zi. Then step through the painting into the philosopher's study for the real texts. The register prints your receipt and my conclusions.</p>
  <h3>How I used AI</h3>
  <p>AI helped me design and build this website, including the 3D rooms and the code. It also helped with the busywork of the analysis: a first rough sort of the 244 fortunes into types, and a script that counts words in the fortunes and in the full Legge translations.</p>
  <p>The analysis itself is mine. I read every fortune, fixed the categories by hand (about 40 changes), picked which passages and fortunes to compare, checked every quote against the full texts, and decided what the numbers actually mean. The dinner conversation is made up, but every line Confucius and Lao Zi say is a real passage.</p>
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
    <li>"Lucky cat." <i>Wikipedia</i>, en.wikipedia.org/wiki/Lucky_cat.</li>
  </ul>`;
