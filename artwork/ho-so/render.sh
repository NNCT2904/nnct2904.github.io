#!/bin/sh
set -eu
cd "$(dirname "$0")"
out=../../static/img/ho-so
work=$(mktemp -d)
mkdir -p "$out"
for pass in 1 2; do
  xelatex -interaction=nonstopmode -halt-on-error -output-directory="$work" forms.tex > "$work/render.log" || { tail -30 "$work/render.log"; exit 1; }
done
pdftoppm -scale-to 2070 -png "$work/forms.pdf" "$work/form"
magick "$work/form-1.png" -quality 91 "$out/cover.webp"
magick "$work/form-2.png" -quality 91 "$out/back.webp"
echo "Envelope proof and log in $work"
