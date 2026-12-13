import stepScoop from '../assets/mako/steps/scoop.webp';
import stepMix from '../assets/mako/steps/mix.webp';
import stepRitual from '../assets/mako/steps/ritual.webp';

import scienceHero from '../assets/mako/science/ingredient-hero.webp';
export const scienceImages = {hero:scienceHero};
import ctaDrink from '../assets/mako/cta/drink.webp';
import ctaWhisk from '../assets/mako/cta/whisk.webp';
import ctaLeaves from '../assets/mako/cta/leaves.webp';
export const ctaIllustrations = {drink:ctaDrink, whisk:ctaWhisk, leaves:ctaLeaves};
import whyGarden from '../assets/mako/why/matcha-garden.webp';
import whyHero from '../assets/mako/why/hero.webp';
import whyMove from '../assets/mako/why/move.webp';
import whyElement from '../assets/mako/why/element.webp';
import whyPace from '../assets/mako/why/pace.webp';
import whyStory from '../assets/mako/why/story.webp';
import whyHeroWide from '../assets/mako/why/hero-garden-ritual.webp';
export const whyImages = { garden: whyGarden, hero: whyHero, heroWide: whyHeroWide, moments: [whyMove, whyElement, whyPace], story: whyStory, principles: [commScoop, faqKitchen, commLeah] };

/** Local, optimisable image sources. See ASSETS.md for origin and intended use. */
import hero from '../assets/mako/hero-athlete-blue-sky.png';
import pressGoop from '../assets/mako/press-goop.png';
import pressVogue from '../assets/mako/press-vogue.png';
import pressNewYorker from '../assets/mako/press-new-yorker.png';
import ritualEnergy from '../assets/mako/ritual-sustained-energy.png';
import ritualFocus from '../assets/mako/ritual-sharper-focus.png';
import ritualPerformance from '../assets/mako/ritual-better-performance.png';
import winningModel from '../assets/mako/winning-side-model-cutout.png';
import studySprint from '../assets/mako/study-sprint-start.png';
import studyBall from '../assets/mako/study-medicine-ball.png';
import studyCable from '../assets/mako/study-cable-row.png';
import athleteCampaign from '../assets/mako/campaign-athlete-shaker-grass.png';
import commAshley from '../assets/mako/community-ashley-tub.png';
import commLeah from '../assets/mako/community-leah-track.png';
import commScoop from '../assets/mako/community-scoop-tub.png';
import commMaddie from '../assets/mako/community-maddie-path.png';
import commGym from '../assets/mako/community-gym-bag.png';
import lifestyleCar from '../assets/mako/campaign-lifestyle-car.png';
import tubCutout from '../assets/mako/product-tub-cutout.png';
import sciReset from '../assets/mako/science-routine-reset.png';
import sciMatcha from '../assets/mako/science-matcha-meets-muscle.png';
import sci5g from '../assets/mako/science-5g-explained.png';
import sciRituals from '../assets/mako/science-rituals.png';
import faqKitchen from '../assets/mako/faq-kitchen-lifestyle.png';
import torii from '../assets/mako/footer-torii-gate.png';
import teaFields from '../assets/mako/footer-tea-fields.png';
import tubsPair from '../assets/mako/product-tubs-pair.png';
import shaker from '../assets/mako/product-shaker.png';
import lifestyleDrinking from '../assets/mako/product-lifestyle-drinking.png';
import offerBadge from '../assets/mako/offer/discount-badge.svg';
import offerTubs from '../assets/mako/offer-tubs.png';
import offerShaker from '../assets/mako/offer-shaker.png';

import shopLatte from '../assets/mako/shop/latte.webp';
import shopVanilla from '../assets/mako/shop/vanilla.webp';
import shopStrawberry from '../assets/mako/shop/strawberry.webp';
import shopKit from '../assets/mako/shop/kit.webp';

export const stepImages = [stepScoop, stepMix, stepRitual];

/** Photos scattered around the closing banner (BrandPageCTA). */
export const ctaPhotos = [commScoop, athleteCampaign, commGym, commLeah];
export const shopImages = { daily: tubCutout, latte: shopLatte, vanilla: shopVanilla, strawberry: shopStrawberry, shaker, kit: shopKit };

export const img = {
  hero,
  press: { goop: pressGoop, Vogue: pressVogue, 'The New Yorker': pressNewYorker } as Record<string, ImageMetadata>,
  ritual: [ritualEnergy, ritualFocus, ritualPerformance],
  winningModel,
  studies: [studySprint, studyBall, studyCable],
  athleteCampaign,
  community: { ashley: commAshley, leah: commLeah, scoop: commScoop, maddie: commMaddie, gym: commGym } as Record<string, ImageMetadata>,
  lifestyleCar,
  // Higher-resolution existing brand photograph replaces the 1024px car banner.
  purchaseCampaign: commLeah,
  tubCutout,
  science: { reset: sciReset, matcha: sciMatcha, '5g': sci5g, rituals: sciRituals } as Record<string, ImageMetadata>,
  faqKitchen,
  torii,
  teaFields,
  gallery: [
    { src: tubsPair, alt: 'Two Mako Daily 5G tubs, front and back label, on a lime background', bg: 'lime' },
    { src: shaker, alt: 'Brushed steel Mako shaker with a sage lid', bg: 'cream' },
    { src: lifestyleDrinking, alt: 'Athlete drinking from a Mako shaker outdoors', bg: 'cream', cover: true },
  ],
  shaker,
  offerBadge,
  offerTubs,
  offerShaker,
};
