# Confucius or Cookie?

A website about fortune cookies and "ancient Chinese wisdom," made by Joshua Wang for CHIN 3400.

Open `index.html` in a browser to view it locally.

## Put it online with GitHub Pages (about 5 minutes)

1. Sign in at github.com and click **New repository**.
2. Name it `confucius-or-cookie`, set it to **Public**, and click **Create repository**.
3. On the new repo page, click **uploading an existing file**.
4. Open the unzipped `confucius-or-cookie` folder on your computer, select **everything inside it** (index.html, css, js, data, analysis, README.md, DESIGN.md), and drag it into the upload box. Upload the files and folders themselves, not the folder that contains them.
5. Click **Commit changes**.
6. Go to **Settings → Pages**. Under "Build and deployment", set Source to **Deploy from a branch**, Branch to **main**, folder **/ (root)**, then click **Save**.
7. Wait about a minute and refresh the page. Your link appears at the top:
   `https://YOUR-USERNAME.github.io/confucius-or-cookie/`

To change something later, open the file on GitHub, click the pencil icon, edit and commit. The site updates in about a minute.

## What's in the folder
- `index.html`: the page
- `css/style.css`: all styling
- `js/world.js`: the 3D restaurant and study, built from voxels with three.js
- `js/ui.js`: clicking objects, the panels, room transitions, the dinner, the gumball machine, the menu analysis, the fortune wall, the receipt, the bamboo library
- `js/quiz.js`: the takeout-box quiz
- `js/content.js`: the text for every object, including the dinner conversation
- `js/quiz-data.js`: the 24 quiz quotes with explanations
- `js/fortunes.js`: the 244 fortunes with their types, plus the word-rate numbers
- `data/`: the raw fortune dataset and the Legge texts used for the analysis
- `analysis/compare.py`: recomputes the word rates and checks every quiz quote word for word (`python3 analysis/compare.py`)
- `DESIGN.md`: design doc
