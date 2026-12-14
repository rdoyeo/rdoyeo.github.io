"""Turn out/scores.csv into the numbers the LaTeX figures read:
macros.tex (counts, tau), hist.csv (score histogram) and themes.csv (toxic comments per theme).
Usage: python make_data.py out/scores.csv [tau]"""
import csv, sys

csv.field_size_limit(sys.maxsize)
path = sys.argv[1]
tau = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
rows = list(csv.DictReader(open(path)))
kept = [r for r in rows if r['kept'] == '1']
scored = [r for r in kept if r.get('toxic')]
fmt = lambda n: f'{n:,}'

macros = {'COMMENTS': fmt(len(rows)), 'KEPT': fmt(len(kept)), 'TOXIC': '', 'TAU': f'{tau:g}'}
if scored:
    toxic = [r for r in scored if float(r['toxic']) >= tau]
    macros['TOXIC'] = fmt(len(toxic))

    # Histogram in bins of 0.05; ybar interval needs a closing row.
    bins = [0] * 20
    for r in scored:
        bins[min(int(float(r['toxic']) * 20), 19)] += 1
    with open('hist.csv', 'w') as f:
        f.write('lo,n\n')
        for i, n in enumerate(bins): f.write(f'{i / 20:.2f},{n or 1e-9}\n')
        f.write(f'1.00,{bins[-1] or 1e-9}\n')
    macros['YTOP'] = str(max(bins) * 2)

    order = ['Insulting', 'Entitled', 'Arrogant', 'Trolling', 'Unprofessional', 'None']
    counts = {t: sum(r['theme'] == t for r in toxic) for t in order}
    if not counts['None']: order.remove('None')
    with open('themes.csv', 'w') as f:
        f.write('theme,n\n')
        for t in order: f.write(f'{"No shared words" if t == "None" else t},{counts[t]}\n')
    macros['THEMES'] = ','.join('No shared words' if t == 'None' else t for t in order)

with open('macros.tex', 'w') as f:
    for k, v in macros.items(): f.write(f'\\def\\{k}{{{v}}}\n')
print(macros)
