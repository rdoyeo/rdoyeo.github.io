#!/bin/sh
# Build the post's figures. Needs a TeX install and Ghostscript.
#   1. python score.py <arch-toxicity>/data/forum out          (add --no-model to skip toxic-bert)
#   2. sh build.sh [tau]
set -e
cd "$(dirname "$0")"
DEST=../../../../public/writing/arch-linux-toxicity-detection
mkdir -p "$DEST"
python3 make_data.py out/scores.csv "${1:-0.5}"
FIGS=pipeline
[ -f hist.csv ] && FIGS="$FIGS scores themes"
for f in $FIGS; do
  pdflatex -interaction=nonstopmode -halt-on-error "$f.tex" > /dev/null
  gs -q -dSAFER -dBATCH -dNOPAUSE -sDEVICE=png16m -r300 -dTextAlphaBits=4 -dGraphicsAlphaBits=4 \
     -sOutputFile="$DEST/$f.png" "$f.pdf"
  echo "$DEST/$f.png"
done
rm -f *.aux *.log
