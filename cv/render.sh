#!/bin/sh
# Regenerate the envelope from the reviewed public download, never from a private export.
set -eu
cd "$(dirname "$0")/.."
pdf=static/assets/CV.pdf
pages=$(pdfinfo "$pdf" | awk '/^Pages:/ {print $2}')
if [ "$pages" != 7 ]; then
  echo "Expected the seven-page public CV. Check the reader's page list." >&2
  exit 1
fi
work=$(mktemp -d)
pdftoppm -scale-to 2400 -png "$pdf" "$work/page"
for n in $(seq 1 "$pages"); do
  magick "$work/page-$n.png" -strip -define webp:lossless=true "$work/page-$n.webp"
  magick "$work/page-$n.png" -resize x1040 -strip -quality 88 "$work/sheet-$n.webp"
done
cp "$work"/*.webp static/img/ho-so/
echo "CV page proofs in $work"
