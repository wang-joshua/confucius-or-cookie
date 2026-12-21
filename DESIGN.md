# Confucius or Cookie? — Design Doc (v5: the 3D restaurant)

Final project for CHIN 3400 · Joshua Wang

## Concept
The website is a place you explore, not a page you scroll. You arrive at the **Golden Lucky Kitchen**, a voxel takeout restaurant seen from a fixed isometric angle like a Sims room, where Confucius and Lao Zi are having dinner. Everything you can click teaches part of the project. A landscape painting on the wall takes you to a second room, **the philosopher's study**, where the real texts live.

The restaurant is the "packaging" and the study is what's behind it. Even the decor makes the argument: the waving lucky cat is Japanese, like the fortune cookie.

## The two rooms
| Object | What it opens |
|---|---|
| Takeout box on the counter | The quiz: reach in, pull a cookie, crack it, guess Confucius/Lao Zi or fortune (10 from a pool of 24). Each philosopher answer shows the closest real fortune in the dataset and what changed |
| Confucius and Lao Zi's table | Dinner: hand them a fortune slip, and each answers with a real passage. Their name icons are portraits rendered from their 3D heads (6 fortunes, 12 passages) |
| Gumball machine | A fortune machine: the machine shakes, a capsule drops and opens, and a real fortune from the 244 unfolds with its type |
| Lucky bamboo | Dracaena, not real bamboo, sold as "Chinese" luck |
| Menu board | The analysis, as menu "dishes": you, will, success, missing virtue and government, in three short courses (what fortunes serve, what's sold out, from the chef) |
| Kitchen door | The back office: who writes fortunes (Donald Lau, Wonton Food) and the 244-fortune wall with filters |
| History wall | The timeline from Kyoto in the 1870s to 1992 |
| Lucky cat | Maneki-neko is Japanese too |
| Register | Your receipt: quiz results and "What I learned" |
| Painting | Portal to the study: the camera zooms into the painting, an ink-wash landscape fills the screen, then zooms out from the moon gate |
| Bamboo shelf | All 12 philosophy passages in full, with Chinese, pinyin, a key term and the closest real fortune; each one rolls open like a scroll |
| Legge's books | Who translated these texts (James Legge, with Wang Tao) and why so many fortunes sound like his Victorian English |
| Writing desk | Key ideas the fortunes never mention: junzi, de, li, Dao, wuwei, government |
| Hanging scroll | Daodejing 64 in full vs. the "thousand li" fortune |
| Pine | Analects IX.27 and nature imagery |
| Ox | Who was Lao Zi |
| Bronze ding | Who was Confucius, and the role of ritual |
| Moon gate | Back to the restaurant (same zoom transition, in reverse) |

## Study layout
The back wall has the bamboo library, the hanging scroll and the moon gate. Along the left wall, in one row, are the pine under the moon window, Legge's books and the bronze ding. The writing desk sits on a rug in the middle. Lao Zi's ox waits on the right, facing the moon gate, as if ready to head west.

## Look
- **Restaurant:** takeout red `#B5161E`, carton white, gold `#E8B23A`, jade plaster, black-and-white checker floor, night-blue background. Signage in Ultra, printed slips and receipts in Courier Prime.
- **Study:** plaster, dark timber `#2E2119`, bamboo `#CDBE93`, cinnabar `#A3301E`, wood planks, misty grey-green background. IM Fell English, with LXGW WenKai TC for Chinese.
- All 3D models are built from boxes in code (three.js r128), lit by one warm sun with soft shadows. Gold paper-slip markers float over things you haven't opened yet and turn grey once you've seen them.

## Accuracy
- Every philosopher line, in the quiz, the dinner and the panels, is checked word for word against the full Legge texts in `data/` (`analysis/compare.py` for the quiz).
- Word-rate numbers come from `analysis/compare.py`. Categories were sorted by AI and corrected by hand.
- The dinner is labeled as imagined. Every line spoken in it is a real passage.

## Accessibility
- A "Things to explore" list opens every object without the 3D view, by keyboard.
- Panels are dialogs that close with Esc.
- Quiz results are announced through `aria-live`.
- Reduced motion turns off the animations.
- On phones, the room zooms in and you drag to look around.
