"""Counts word patterns per 1,000 words in the fortunes vs. Legge's Analects and Daodejing,
and checks every quiz quote word for word against the full texts.
Run from the project folder:  python3 analysis/compare.py
Texts: Standard Ebooks editions of Legge's translations (public domain), saved as plain text in data/."""
import re, json, html
read = lambda p: open(p, encoding="utf8").read()
F = list(dict.fromkeys(l.strip() for l in read("data/fortunes-raw.txt").splitlines() if l.strip()))
texts = {"fortunes": " ".join(F), "analects": read("data/analects-legge.txt"), "daodejing": read("data/daodejing-legge.txt")}
words = lambda s: re.findall(r"[a-z]+(?:'[a-z]+)?", s.lower().replace("’", "'"))
pats = {"you": r"\b(you|your|yours|yourself|yourselves)\b", "will": r"\bwill\b", "I / me / my": r"\b(i|me|my|mine|myself)\b",
        "success": r"\bsuccess(ful|fully)?\b|\bsucceed", "luck / fortune": r"\b(luck|lucky|fortune|fortunate)\b",
        "love": r"\blov(e|es|ed|ing)\b", "money / wealth / rich": r"\b(money|wealth|wealthy|rich|riches)\b",
        "virtue": r"\bvirtu(e|es|ous)\b", "superior man": r"\bsuperior man\b", "Tao / the Way": r"\btao\b|\bthe way\b",
        "sage": r"\bsage\b", "ruler / government": r"\b(ruler|rulers|govern|government|governing|prince|princes|state|kingdom)\b",
        "ritual / propriety": r"\b(rules of propriety|propriety|ceremon(y|ies)|ritual)\b", "learn": r"\blearn(ing|ed|s)?\b",
        "heart": r"\bheart\b", "dream": r"\bdreams?\b",
        "family / filial": r"\b(filial|parents?|father|fathers|mother|family|families|brothers?|elder|elders)\b",
        "friend": r"\bfriends?(hip)?\b", "happy / happiness": r"\bhapp(y|iness|ily)\b",
        "nature (water, mountain…)": r"\b(water|waters|mountain|mountains|river|rivers|tree|trees|valley|sea|seas)\b",
        "Heaven": r"\bheaven\b"}
out = {}
for name, t in texts.items():
    w = words(t); low = " ".join(w)
    out[name] = {"words": len(w), "per1000": {k: round(len(re.findall(p, low)) * 1000 / len(w), 1) for k, p in pats.items()},
                 "counts": {k: len(re.findall(p, low)) for k, p in pats.items()}}
    print(name, out[name]["words"], "words;", '"He who":', len(re.findall(r"\bhe who\b", t.lower())))
for k in pats: print(f"{k:22s}", *[f"{out[x]['per1000'][k]:6}" for x in out])
json.dump(out, open("analysis/compare.json", "w"), indent=1)
norm = lambda s: re.sub(r"[^a-z]", "", html.unescape(s).lower())
A, D, FF = norm(texts["analects"]), norm(texts["daodejing"]), [norm(f) for f in F]
qd = read("js/quiz-data.js")
for m in re.finditer(r'kind: "(phil|cookie)".*?q: "((?:[^"\\]|\\.)*)"', qd, re.S):
    k, q = m.group(1), m.group(2).replace('\\"', '"')
    ok = (norm(q) in A or norm(q) in D) if k == "phil" else norm(q) in FF
    print("OK " if ok else "MISMATCH ", k, q[:60])
