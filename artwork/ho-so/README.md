# Hồ sơ artwork

The [Three.js scene](../../src/components/HoSo/scene.ts) builds the pocket, flap, fasteners, cord and loose sheets. The WebP files in [static/img/ho-so](../../static/img/ho-so) supply their print. Docusaurus uses those files directly, so a normal site build needs no TeX tools.

## Changing the print

Edit [forms.tex](forms.tex) and run `./artwork/ho-so/render.sh` from the repository root. The script needs XeLaTeX with TikZ, Times New Roman, Arial, Poppler's `pdftoppm` and ImageMagick 7. It leaves both PDF proofs in a temporary directory and writes the English and Vietnamese covers and backs to the site. Commit any updated WebP files with the artwork.

The Docusaurus locale controls the heading and the envelope print. Only the `vi` locale uses [the Vietnamese strings](../../i18n/vi/code.json) and the `-vi.webp` artwork. Choosing a PDF language does not change the page language.

The inserts come from the [public Ministry CV](../../static/assets/CV.pdf). Keep unredacted exports outside the site. After replacing the public PDF, run `yarn cv`. The small `sheet-*.webp` images go on the 3D meshes. The [résumé reader](../../src/components/HoSo/index.tsx) loads the sharper `page-*.webp` files on demand. The PDF retains selectable text.

## Pen and ink

The [pen SVG](../../src/components/HoSo/fountain-pen.svg) has separate nib and plunger groups. The résumé button moves them behind the fixed barrel.

The [Tsuki-yo model](tsuki-yo.mjs) uses an orthographic camera. In a browser module with Three.js available, call `renderTsukiYo()` to get the transparent canvas. Export it as a PNG, then run `magick tsuki-yo.png -resize 574x350 -strip -quality 95 static/img/ho-so/tsuki-yo.webp` from the repository root. Only the rendered image loads on the desk.

## References

The bottle model takes its oval profile from [Cult Pens’ Iroshizuku description](https://cultpens.com/en-us/products/pilot-iroshizuku-ink). The [Tsuki-yo reference](https://zakkajoy.com/products/iroshizuku-bottled-ink-tsuki-yo) informed the black cap and silver cord.

The front and back follow the first illustration in [Vieclamnhamay's application guide](https://vieclamnhamay.vn/tin-tuc/goi-y-cach-viet-ho-so-xin-viec-chuan-cho-moi-ung-vien). The printed fields and checklist are adapted to an academic résumé.

The cover uses a crop of [Hoan Kiem Lake, Hanoi](https://commons.wikimedia.org/wiki/File:Hoan_kiem_hanoi_1999.jpg), a public-domain photograph by Bob Tubbs (1999), stored here as `hoan-kiem.jpg`.
