# Archived hero backgrounds

Other drawings with the same effects as the live hero (mesh sea, the car growing right to left, the pink hover glow),
kept to look at later. Nothing on the site imports this folder, so it isn't in the build, but it is type-checked, so it
keeps working as the hero code changes.

| Export | Drawing | Photo |
| --- | --- | --- |
| `RedHeadlightNoGlow` | the live drawing, without the glowing headlight lines | reference/car-photos/9.jpg |
| `OrangeHeadlight` | orange McLaren headlight close-up | 8.jpg |
| `TealHeadlight` | teal McLaren headlight from above | 10.jpg |
| `Red650SHeadlight` | red McLaren 650S headlight on white | 11.jpg |
| `TreesHeadlight` | McLaren headlight against trees | 15.png |
| `GreyHeadlight` | grey McLaren headlight close-up | 17.png |

To try one, in src/components/Hero.tsx replace `<HeroBackground />` with, say, `<OrangeHeadlight />` imported from
`"../archive/hero"`.
