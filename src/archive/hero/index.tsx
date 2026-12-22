import { HeroScene } from "../../components/hero/HeroScene";
import { DRAWING as RED, FIT as RED_FIT } from "../../components/hero/redHeadlight";
import { DRAWING as GREY, FIT as GREY_FIT } from "./greyHeadlight";
import { DRAWING as ORANGE, FIT as ORANGE_FIT } from "./orangeHeadlight";
import { DRAWING as RED650S, FIT as RED650S_FIT } from "./red650SHeadlight";
import { DRAWING as TEAL, FIT as TEAL_FIT } from "./tealHeadlight";
import { DRAWING as TREES, FIT as TREES_FIT } from "./treesHeadlight";

/**
 * Other hero backgrounds with the same effects as the live one (mesh sea, the car growing right to left, the hover
 * glow), kept to look at later. Nothing on the site imports this folder, so none of it is in the build.
 *
 * To try one, in Hero.tsx swap `<HeroBackground />` for e.g. `<OrangeHeadlight />`, imported from "../archive/hero".
 */

/** the live drawing without the glowing headlight lines */
export const RedHeadlightNoGlow = () => <HeroScene drawing={RED} fit={RED_FIT} dim />;

// the other drawings, at full brightness, as they were first made (add `dim glow` to match the live look)
export const OrangeHeadlight = () => <HeroScene drawing={ORANGE} fit={ORANGE_FIT} />;
export const TealHeadlight = () => <HeroScene drawing={TEAL} fit={TEAL_FIT} />;
export const Red650SHeadlight = () => <HeroScene drawing={RED650S} fit={RED650S_FIT} />;
export const TreesHeadlight = () => <HeroScene drawing={TREES} fit={TREES_FIT} />;
export const GreyHeadlight = () => <HeroScene drawing={GREY} fit={GREY_FIT} />;
