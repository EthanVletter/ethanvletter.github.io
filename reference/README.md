# Reference material for the hero drawing

Not part of the site and never published. Kept so the source photos and the tools that made the car drawings aren't
lost.

## car-photos/ and ink-drawings/

The photos the hero drawings were traced from, and the black-and-white ink drawing made from each (2400 px wide).

| Photo | Ink drawing | Spec | Used by |
| --- | --- | --- | --- |
| 9.jpg | ink2.png | num2 | the live hero, src/components/hero/redHeadlight.ts |
| 8.jpg | ink1.png | num1 | src/archive/hero/orangeHeadlight.ts |
| 10.jpg | ink3.png | num3 | src/archive/hero/tealHeadlight.ts |
| 11.jpg | ink4.png | num4 | src/archive/hero/red650SHeadlight.ts |
| 15.png | ink8.png | num8 | src/archive/hero/treesHeadlight.ts |
| 17.png | ink10.png | num10 | src/archive/hero/greyHeadlight.ts |

## tracing/

Turns a photo into a drawing data file for the site. Needs Python with Pillow and numpy.

- `numspecs.py`: one spec per photo (`num1` to `num10`): the hand-traced main lines, boxes left out of edge detection,
  the headlight outline and per-photo settings.
- `lineart.py`: a clean line drawing of the whole photo. Run it first, ink.py reads its .ts output:
  `python lineart.py num2 ../car-photos prev.png lines2.ts`
- `ink.py`: the ink drawing (crisp outlines, solid black for deep shadow, hatching for lighter shadow, car only), as a
  picture and, with a last argument, as the site's data file:
  `python ink.py num2 ../car-photos lines2.ts ../ink-drawings/ink2.png redHeadlight.ts`.
  Put the .ts in src/components/hero/ and set its `FIT` (where the photo sits in the 1200 x 700 hero) by hand.
- `cdp.mjs`: screenshots a page in headless Edge and logs console errors:
  `node cdp.mjs http://localhost:5173/ <out folder> <screens> <wait ms>`.

Specs, photos and drawings for the earlier versions are in the git history if they are ever needed again.
