#!/bin/sh
set -eu
cd "$(dirname "$0")"
out=../../static/img/ho-so
work=$(mktemp -d)
mkdir -p "$out"
for suffix in "" "-vi"; do
  input=forms.tex
  if [ "$suffix" = "-vi" ]; then
    input='\def\Vietnamese{}\input{forms.tex}'
  fi
  for pass in 1 2; do
    xelatex -interaction=nonstopmode -halt-on-error -output-directory="$work" \
      -jobname="forms$suffix" "$input" > "$work/render.log" || { tail -30 "$work/render.log"; exit 1; }
  done
  pdftoppm -scale-to 2070 -png "$work/forms$suffix.pdf" "$work/form$suffix"
  magick "$work/form$suffix-1.png" -quality 91 "$out/cover$suffix.webp"
  magick "$work/form$suffix-2.png" -quality 91 "$out/back$suffix.webp"
done
echo "Envelope proofs and logs in $work"
