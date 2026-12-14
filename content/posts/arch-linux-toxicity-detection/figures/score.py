"""Run the blog post's pipeline over the scraped Newbie Corner data:
clean -> language filter -> toxic-bert -> TF-IDF theme matching.
Usage: python score.py <arch-toxicity>/data/forum out_dir [--no-model]
--no-model stops after the language filter (no toxic-bert download)."""
import csv, glob, json, os, re, sys

import numpy as np
import torch
from lingua import Language, LanguageDetectorBuilder
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from transformers import AutoModelForSequenceClassification, AutoTokenizer

forum_dir, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

# Load: some files are several JSON arrays joined by commas, so wrap in [] and flatten.
threads = {}
def walk(x):
    if isinstance(x, list):
        for y in x: walk(y)
    elif isinstance(x, dict) and 'comments' in x:
        threads[x['link']] = x
for f in sorted(glob.glob(os.path.join(forum_dir, 'forum_data*.json'))):
    walk(json.loads('[' + open(f).read() + ']'))
comments = [(t['link'], c) for t in threads.values() for c in t['comments']]
print('threads', len(threads), 'comments', len(comments), flush=True)

# Clean: drop lines that look like logs, commands or config.
LOG = re.compile(r'(\d{2}:\d{2}:\d{2}|\[\s*\d+(\.\d+)?\]|\w+\[\d+\]:|^\s*[$#]\s|^\s*\S+=\S|/(usr|etc|dev|sys|proc|var|home|boot|tmp)/|0x[0-9a-f]+|::)', re.I)
def clean(text):
    keep = []
    for line in (text or '').split('\n'):
        letters = sum(ch.isalpha() for ch in line)
        if LOG.search(line) or letters < 0.6 * max(len(line.replace(' ', '')), 1):
            continue
        keep.append(line)
    s = ' '.join(keep)
    s = re.sub(r'Last edited by .*?\(.*?\)\s*$', '', s)
    return re.sub(r'\s+', ' ', s).strip()

# Language filter.
detector = LanguageDetectorBuilder.from_all_languages().with_preloaded_language_models().build()
TAU_LANG, N_MIN = 0.5, 3
rows = []
for link, c in comments:
    text = clean(c.get('content'))
    words = len(text.split())
    p_en = detector.compute_language_confidence(text, Language.ENGLISH) if words else 0.0
    rows.append({'link': link, 'id': c.get('id'), 'user': c.get('user'), 'order': c.get('order'),
                 'words': words, 'p_en': round(p_en, 4), 'kept': int(p_en >= TAU_LANG and words >= N_MIN),
                 'text': text})
print('kept', sum(r['kept'] for r in rows), flush=True)
labels = []
kept = [r for r in rows if r['kept']]
if '--no-model' not in sys.argv:
    # toxic-bert: multi-label, sigmoid per label.
    name = 'unitary/toxic-bert'
    tok = AutoTokenizer.from_pretrained(name)
    model = AutoModelForSequenceClassification.from_pretrained(name).eval()
    dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
    model.to(dev)
    labels = [model.config.id2label[i] for i in range(model.config.num_labels)]
    kept.sort(key=lambda r: r['words'])  # batch similar lengths together
    B = 32
    with torch.no_grad():
        for i in range(0, len(kept), B):
            batch = kept[i:i + B]
            enc = tok([r['text'] for r in batch], return_tensors='pt', truncation=True, max_length=512, padding=True).to(dev)
            p = torch.sigmoid(model(**enc).logits).cpu().numpy()
            for r, row in zip(batch, p):
                for l, v in zip(labels, row): r[l] = float(v)
            if i % (B * 50) == 0: print('scored', i, '/', len(kept), flush=True)

# Themes: TF-IDF fit on every kept comment plus the descriptions, cosine to each description.
THEMES = {
    'Insulting': 'Using derogatory language to demean others.',
    'Entitled': 'Expressing a sense of superiority and demanding behavior.',
    'Arrogant': 'Displaying an overbearing sense of self-importance.',
    'Trolling': 'Provoking others intentionally to create discord.',
    'Unprofessional': 'Engaging in behavior that is not aligned with professional conduct.',
}
vec = TfidfVectorizer(stop_words='english').fit([r['text'] for r in kept] + list(THEMES.values()))
D = vec.transform(list(THEMES.values()))
sims = cosine_similarity(vec.transform([r['text'] for r in kept]), D)
for r, s in zip(kept, sims):
    r['theme_sim'] = float(s.max())
    r['theme'] = list(THEMES)[int(s.argmax())] if s.max() > 0 else 'None'

fields = ['link', 'id', 'user', 'order', 'words', 'p_en', 'kept'] + labels + ['theme', 'theme_sim', 'text']
with open(os.path.join(out, 'scores.csv'), 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields, extrasaction='ignore')
    w.writeheader()
    for r in rows: w.writerow(r)
print('done', flush=True)
