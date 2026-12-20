/**
 * Centralised site copy.
 *
 * Items marked `// PLACEHOLDER — needs approval` were carried over verbatim
 * from the Framer reference to preserve layout, but are visibly placeholder or
 * conflicting content (gummy/cycle language, floss quotes, AG1 references,
 * duplicated ingredient text, mismatched campaign price). Do not treat them as
 * approved claims. See README › "Copy flagged for approval".
 */

import { url } from '../lib/url';

export const announcement = {
  // PLACEHOLDER — needs approval ("Macha" spelling and "3 million" claim)
  text: 'Join the 3 million Macha lovers who love Mako',
};

export const nav = [
  { label: 'Shop', href: url('/shop') },
  { label: 'Why Mako?', href: url('/why-mako') },
  { label: 'Subscribe & Save 10%', href: url('/shop/mako-daily-5g') },
  { label: 'Science', href: url('/science') },
] as const;

export const shopAll = {
  title: 'Find your daily ritual.',
  eyebrow: 'The Mako collection',
  // PLACEHOLDER — approved demo concepts; names and prices are not live merchant inventory.
  intro: 'From your first sip to your everyday essentials.',
  introMore: 'Explore matcha, shakers and a kit to bring it all together.',
  searchLabel: 'Search products',
  searchPlaceholder: 'Try matcha, vanilla or shaker',
  emptyTitle: 'No rituals found.',
  emptyBody: 'Try another name or explore the full collection.',
  reset: 'Clear search',
};

export const shopProductCopy = {
  concept: 'Demo product',
  original: 'The daily ritual',
  add: 'Add to bag',
  added: 'Added to your bag.',
  back: 'Explore all products',
  description: 'A closer look',
  more: 'Keep exploring',
};

export const hero = {
  title: ['It’s Mako macha,', 'now with creatine.'],
  // PLACEHOLDER — needs approval (gummy / bloating / cycle copy from another product)
  body: 'Meet the first clinically-powered daily gummy designed to support bloating, improve mood, and more throughout all phases of your cycle.',
  cta: 'Get started', pause: 'Pause background video', play: 'Play background video',
  imageAlt: 'Athlete drinking from a Mako shaker while holding a Mako tub against a clear blue sky',
};

// PLACEHOLDER — needs approval. These quotes describe a dental floss product and
// must not ship as Mako press endorsements.
export const press = [
  { outlet: 'goop', quote: 'It is full-on over-and-above SUPERIOR to any other floss I’ve tried. I recommend it to everyone — It just… does the job better and less irritatingly' },
  { outlet: 'Vogue', quote: 'Switching to more thoughtfully formulated products is a win, not only in terms of ingredients but also in terms of design.' },
  { outlet: 'The New Yorker', quote: 'If you’re going to fish around your gums for debris, you may as well add some nourishing coconut oil to the floss: Cocofloss glides easier, and it comforts the gums while cleaning the house' },
];

export const ritual = {
  tag: 'The daily ritual',
  title: ['Best Day Energy.', 'Every Day.'],
  body: [
    'Every athlete has a ritual. The early starts, the extra reps, the moments of preparation before showing up to perform. Mako brings matcha for the energy and 5g of creatine for strength support into one simple daily ritual, helping you stay consistent with the work behind every win.',
    'Whether you’re chasing a new personal best or simply showing up for yourself, make Mako part of your everyday routine.',
  ],
  shopCta: 'Shop now',
  viewProduct: 'View product',
  products: [
    { name: 'Mako Daily 5G', description: 'Your everyday matcha + creatine ritual.' },
    { name: 'The 90-Day Ritual', description: 'Stock up on Mako Daily 5G.' },
    { name: 'Your Daily Ritual Kit', description: 'Explore Mako Daily 5G and the first-order shaker offer.' },
  ],
  benefits: [
    { label: 'Sustained Energy', icon: 'bolt', motion: 'pulse', alt: 'Sprinter in motion on a blue running track' },
    { label: 'Sharper Focus', icon: 'focus', motion: 'rotate', alt: 'Tennis player focused at the net' },
    { label: 'Better Performance', icon: 'flex', motion: 'flex', alt: 'Athlete stretching against a blue sky' },
  ],
} as const;

export const winningSide = {
  tag: 'The winning side',
  body: 'Mako is made for the everyday winners. With matcha for a natural caffeine boost and 5g of creatine to support strength and performance, it’s your daily ritual for showing up stronger, staying consistent, and celebrating every little win. Because winning isn’t just about the finish line. It’s about how you show up every day.',
  imageAlt: 'Smiling athlete holding a green Mako Daily 5G tub towards the camera',
};

// Study figures need source citations before launch (meta-analysis references).
export const studies = [
  { stat: '10–20%', body: 'Improvement reported for certain high-intensity or repetitive exercise performance measures following creatine loading.', alt: 'Sprinter exploding out of the blocks on an orange track' },
  { stat: '+11.35 kg', body: 'Additional lower-body strength improvement reported in the same meta-analysis.', alt: 'Athlete in red training with a medicine ball', cta: true },
  { stat: '2–4 lb', body: 'Additional fat-free mass or body-mass gain reported in some longer-term creatine-plus-training studies.', alt: 'Athlete training on a cable machine' },
];

export const ingredients = {
  title: 'All Natural. Only clean ingredients.',
  servingSize: 'Serving size: 1 scoop (approx. 7.5g)',
  // PLACEHOLDER — needs approval: says 30 servings while the 90-day supply implies 90.
  servingsPerContainer: 'Servings per container: 30',
  rows: [
    { name: 'Ceremonial-grade Matcha (Camellia sinensis)', amount: '1.5g' },
    { name: 'Creatine Monohydrate', amount: '5g' },
  ],
  other: 'Other ingredients: Natural Flavor, Sunflower, Lecithin (for improved mixability)',
  details: [
    { title: 'Creatine Monohydrate 5G', body: 'Creatine supports the body’s energy system. Each scoop of Mako Daily contains 5g of creatine monohydrate. Explore how the ingredient is studied alongside training.', href: '/science#creatine' },
    { title: 'Ceremonial-grade Matcha', body: 'Matcha is powdered green tea made from Camellia sinensis. Mako Daily contains 1.5g per scoop. Learn about matcha, its caffeine content and what to consider in your routine.', href: '/science#matcha' },
  ],
};

export const athlete = {
  title: 'Athlete obsessed',
  kicker: 'We aim to delight',
  // PLACEHOLDER — needs approval: AG1 reference.
  body: 'Our newest innovation, Mako Creatine, gives you everything in clinically backed AG1 Next Gen, plus creatine. Our newest innovation, Mako Creatine, gives you everything in clinically backed AG1 Next Gen, plus creatine.',
  // Describes both the photo and the looping film over it (the film itself is hidden from screen readers).
  imageAlt: 'Mid-stride on sunlit grass, an athlete drives forward with a Mako steel shaker swinging from one hand',
};

export const community = [
  { img: 'ashley', handle: '@ashleyyT', caption: 'Sports Fitness Expert', captionPos: 'top', social: 'light', alt: 'Creator holding a Mako tub in her kitchen' },
  { img: 'leah', handle: '@leah.fit', caption: 'I love that it’s just one simple daily habit', captionPos: 'top', social: 'dark', alt: 'Runner on a track beside a Mako shaker and tub' },
  { img: 'scoop', handle: null, caption: 'Mako in your daily routine', captionPos: 'bottom', social: null, alt: 'Scoop of matcha powder above a Mako tub' },
  { img: 'maddie', handle: '@maddie_', caption: null, captionPos: 'bottom', social: 'light', alt: 'Creator taking a selfie on a countryside path' },
  { img: 'gym', handle: null, caption: 'Your everyday ritual', captionPos: 'bottom', social: null, alt: 'Mako tub in an open gym bag with trainers' },
] as const;

export const productCampaign = {
  // PLACEHOLDER — needs approval: name and price conflict with the product page ($89–$116).
  name: 'Daily Cycle Support',
  price: 'Starting from $58.65',
  cta: 'Learn more',
  // Read out after the button text, so the link says where it goes.
  ctaContext: 'about Mako Daily 5G',
  // Extra cards. No prices or ratings of their own: none have been supplied.
  more: [
    { name: 'The 90-Day Ritual', note: 'Stock up on Mako Daily 5G.' },
    { name: 'Your Daily Ritual Kit', note: 'Explore Mako Daily 5G and the first-order shaker offer.' },
  ],
  imageAlt: 'Mako tub and shaker beside an athlete’s running shoes on a track',
};

export const science = {
  title: 'Get the scoop on the science',
  // Story cards open dedicated, readable journal articles.
  posts: [
    { tag: 'Sports & Fitness', title: 'Why Your Routine May Need a Reset', img: 'reset', href: '/blog/routine-reset' },
    { tag: 'Wellness & Lifestyle', title: 'Matcha Meets Muscle', img: 'matcha', href: '/blog/matcha-meets-muscle' },
    { tag: 'Sports & Fitness', title: '5G: The Secret Explained', img: '5g', href: '/blog/5g-explained' },
    { tag: 'Wellness & Lifestyle', title: 'Rituals: Choosing What’s Best', img: 'rituals', href: '/blog/daily-ritual' },
  ],
};

export const faqs = [
  { q: 'What is Mako Daily?', a: 'Mako combines ceremonial-grade matcha with 5g of creatine monohydrate in one convenient daily ritual. It’s designed for people who want to bring wellness and performance into their everyday lives, without a complicated supplement routine.' },
  { q: 'Why combine matcha and creatine?', a: 'Matcha and creatine bring two ingredients into one convenient daily ritual. Follow the product directions and choose a routine that works for you.' },
  { q: 'Who is Mako for?', a: 'Mako is designed for adults looking for a simple daily matcha and creatine routine. Ask a qualified healthcare professional if you have questions about whether it suits you.' },
  { q: 'When should I take Mako?', a: 'Choose a time that fits your daily routine. Follow the directions on your product label.' },
  { q: 'Are there any side effects?', a: 'Matcha contains caffeine and individual responses vary. Check the ingredients and speak with a healthcare professional about any concerns.' },
  { q: 'Can I take it on rest days?', a: 'Consistency is part of a daily ritual. Follow your product’s directions and your healthcare professional’s advice.' },
];

export const approach = {
  title: 'The Mako Approach.',
  items: [
    { n: '①', title: 'Clinically-Backed Ingredients', body: 'Meticulously sourced, high-quality actives supported by results-based research' },
    // PLACEHOLDER — needs approval: "hormonal fluctuations … phases" is cycle-product copy.
    { n: '②', title: 'Performance for All Phases', body: 'Designed to address hormonal fluctuations all month long, not just in certain phases' },
    { n: '③', title: 'Formulated with Experts', body: 'Produced in collaboration with leading doctors, nutritionists, and scientists' },
    { n: '④', title: 'Superior Quality & Testing', body: 'Rigorous third-party testing for consistent, trusted quality' },
  ],
};

export const footer = {
  marquee: 'Top Macha sourced from Kagoshima, Japan',
  columns: [
    { title: 'Shop', links: [{ label: 'Shop all', href: url('/shop') }, { label: 'Mako Daily 5G', href: url('/shop/mako-daily-5g') }, { label: 'Reviews', href: url('/shop/mako-daily-5g') }, { label: 'Store Locator', href: url('/#find') }] },
    { title: 'Account', links: [{ label: 'Your Bag', href: url('/cart') }, { label: 'Checkout', href: url('/checkout') }] },
    { title: 'Support', links: [{ label: 'FAQ', href: url('/#faq') }, { label: 'Shipping & Returns', href: url('/#faq') }, { label: 'Support Center', href: url('/#faq') }] },
    { title: 'Company', links: [{ label: 'About Us', href: url('/why-mako') }, { label: 'Science', href: url('/science') }, { label: 'Journal', href: url('/blog') }, { label: 'Contact Us', href: url('/#faq') }] },
  ],
  legal: '© 2026 Mako All Rights Reserved',
  legalLinks: ['Accessibility', 'Terms of Use', 'Privacy Policy'],
};

export const offer = {
  label: 'Special offer',
  title: ['Get 25% off', 'your first order'],
  // PLACEHOLDER — needs approval: promotional claims are demo content.
  body: 'and up to $100 worth of vouchers and Mako shaker cups. Save up to $30!',
  cta: 'Claim your offer',
  dismiss: 'No thanks',
};

// Draft editorial copy for the new brand pages. Ingredient amounts come from
// the existing label data; no Mako-specific clinical trial is implied.
export const whyMako = {
  eyebrow: 'Why Mako',
  title: ['Made for the way', 'you show up.'],
  intro: 'Early starts. Fresh air. One more rep. Or simply a moment to yourself. Mako brings matcha and creatine into one daily ritual, made to fit the life you actually live.',
  primary: 'Find your ritual', secondary: 'Explore the science',
  imageAlt: 'Athlete in an ivory tank holding a green Mako Daily 5G tub',
  formula: 'Matcha + creatine. One daily ritual.',
  // PLACEHOLDER — describes the stand-in tea-field photo; rewrite when the generated hero image is in
  heroWideAlt: 'Mako Daily 5G tub beside an athlete holding iced matcha on a garden bench',
  principlesTitle: ['Small habits.', 'Your kind of progress.'],
  principlesIntro: 'A daily ritual can be simple. Start with a familiar moment, and make it your own.',
  principles: [
    { n: '01', title: 'Keep it simple.', body: 'Matcha and creatine together, without another complicated step in your day.', alt: 'A scoop of green matcha powder held above a Mako Daily 5G tub' },
    { n: '02', title: 'Make room for you.', body: 'A morning pause, a pre-training moment or a familiar habit in a busy week.', alt: 'Woman in a sunlit kitchen holding a green drink beside a Mako tub' },
    { n: '03', title: 'Go at your pace.', body: 'Your ritual belongs to you. Consistency can look different from one person to the next.', alt: 'Runner tying her shoe on a red track beside a Mako tub and steel shaker' },
  ],
  momentsTitle: 'For the everyday in every athlete.',
  // PLACEHOLDER — needs approval (new kicker, intro and card lines for the centred moments section)
  momentsKicker: 'Everyday athletes',
  momentsIntro: 'Wherever your day takes you, a scoop of Mako can come along. Find the moment that feels like yours.',
  moments: [
    { title: 'On the move.', body: 'Before the run, the commute or the climb.', alt: 'Runner jogging beside the sea in green and cream activewear', icon: 'bolt' },
    { title: 'In your element.', body: 'Courtside, in the gym, wherever you feel most like you.', alt: 'Athlete holding a basketball on a blue outdoor court', icon: 'focus' },
    { title: 'At your own pace.', body: 'Slow mornings and steady routines count too.', alt: 'Woman tying her running shoe beside a garden path', icon: 'flex' },
  ],
  storyTag: 'The winning side', storyTitle: 'The habit behind the highlights.',
  storyBody: 'Some days you chase a personal best. Other days, showing up is the win. We believe the moments in between matter too: the preparation, the pause and the small routines you come back to.',
  storyAfter: 'That’s the space Mako is made for: a simple ritual within the life you already live.',
  storyAlt: 'Two athletes relaxing together on a park bench after a run',
  stepsTag: 'Make it a ritual', stepsTitle: 'A little moment. Every day.',
  steps: [
    { title: 'Start with your scoop.', body: 'Use the serving directions on your Mako product label.', icon: 'scoop' },
    { title: 'Mix it your way.', body: 'Make your drink according to the pack instructions, and take a moment to enjoy it.', icon: 'whisk' },
    { title: 'Find your rhythm.', body: 'Choose a time that fits your day, and build a rhythm that feels like yours.', icon: 'clock' },
  ],
  stepAlts: ['Hand holding a wooden scoop of green matcha powder above a cream dish', 'Hands whisking green matcha in a cream ceramic bowl', 'Woman holding an iced matcha latte during a quiet morning pause'],
  nextTitle: 'Curious about what goes in?', nextBody: 'Get to know matcha, creatine and the thinking behind the daily ritual.', nextSecondary: 'Shop Mako',
};

export const sciencePage = {
  eyebrow: 'The science', title: ['Get to know', 'your daily scoop.'],
  intro: 'Two ingredients at the heart of Mako Daily 5G. A closer look at what they are, why they’re paired, and how to read the research.',
  heroAlt: 'Matcha and white powder in cream bowls beside green tea leaves and a matcha drink',
  formulaTag: 'Inside Mako Daily 5G', formulaTitle: 'Two key ingredients. One simple ritual.',
  formulaIntro: 'The current Mako Daily 5G formula lists 1.5g of matcha and 5g of creatine monohydrate per scoop. Always check your pack for the full ingredient list and serving directions.',
  ingredients: [
    { id: 'matcha', n: '01', title: 'Matcha', amount: '1.5g', subtitle: 'Ceremonial-grade matcha', body: 'Matcha is powdered green tea from Camellia sinensis. It contains caffeine, so your personal caffeine intake and sensitivity are worth considering when choosing your daily routine.', note: 'The green-tea ingredient', source: 'NCCIH · Green tea', href: 'https://www.nccih.nih.gov/health/green-tea' },
    { id: 'creatine', n: '02', title: 'Creatine monohydrate', amount: '5g', subtitle: 'Creatine monohydrate', body: 'Creatine is a compound involved in the body’s energy system. Research on supplementation often looks at repeated, short bursts of high-intensity exercise, alongside training.', note: 'The creatine ingredient', source: 'ISSN · Creatine position stand', href: 'https://doi.org/10.1186/s12970-017-0173-z' },
  ],
  amountLabel: 'Per scoop · current formula',
  contextTag: 'Evidence, in context', contextTitle: 'Good questions belong in a good routine.',
  contextTitleLines: ['Good questions belong', 'in a good routine.'],
  contextAlts: ['Green matcha and white powder in metal measuring scoops', 'Green Mako Daily 5G tub held against a blue sky', 'Steel Mako shaker held beside an athlete'],
  context: [
    { n: '01', title: 'Start with the ingredient.', body: 'Ingredient research helps explain how a compound is studied. It is not the same as a clinical trial of the finished Mako formula.' },
    { n: '02', title: 'Read beyond the headline.', body: 'Who took part? What dose was used? For how long? Training, study design and the outcome measured all affect what a result means.' },
    { n: '03', title: 'Leave room for the individual.', body: 'Experience varies. Follow your product label, consider your caffeine intake, and get personal guidance if you are unsure what suits you.' },
  ],
  readingTag: 'Keep learning', readingTitle: 'A little more behind the scoop.',
  reading: [
    { tag: 'Ingredient guide', title: 'Matcha Meets Muscle', body: 'Understand the green-tea ingredient and its caffeine content.', image: 'matcha', href: '/blog/matcha-meets-muscle', cta: 'Explore matcha' },
    { tag: 'Ingredient guide', title: '5G: The Secret Explained', body: 'Meet creatine monohydrate and its place in ingredient research.', image: '5g', href: '/blog/5g-explained', cta: 'Explore creatine' },
    { tag: 'The daily ritual', title: 'Rituals: Choosing What’s Best', body: 'A simpler approach to building a routine you want to return to.', image: 'rituals', href: '/blog/daily-ritual', cta: 'Find your rhythm' },
  ],
  faqTitle: 'Your questions, answered.',
  nextTitle: 'Find your daily ritual.', nextBody: 'Explore Mako Daily 5G and the rest of the collection.', shopCta: 'Shop Mako', nextSecondary: 'Why Mako?',
};


export const deliveryCopy = {
  title: 'Delivery address', summary: 'Deliver to',
  name: 'Full name', street: 'Street address', apartment: 'Apartment, suite, etc. (optional)',
  city: 'City', region: 'State / region (optional)', postalCode: 'Postal code (optional)',
  email: 'Email address', country: 'Country', countryPlaceholder: 'Select a country', phone: 'Phone (optional)', required: 'Please complete this field.',
};

// Journal copy: ingredient context, without claims about trials of the finished formula.
export const journal = {
  back: 'All articles', related: 'Keep reading', read: 'Read article', title: 'A little more behind the scoop.', intro: 'Explore ingredients, everyday routines and the thinking behind Mako.', category: 'The Mako Journal',
  posts: [
    { slug: 'routine-reset', title: 'Why Your Routine May Need a Reset', image: 'reset', category: 'Sports & Fitness', intro: 'A useful routine supports your day. It can change as your life changes.', sections: [
      { title: 'Start with what your day looks like.', paragraphs: ['Early starts, training sessions and rest days do not always follow the same pattern. Before adding another habit, look at the moments you already make time for: breakfast, a walk or getting ready for work.', 'Choose one familiar moment as your starting point. A small routine that fits your actual schedule is easier to return to than a long list of new rules.'] },
      { title: 'Keep the preparation simple.', paragraphs: ['Put what you need within reach. A clean shaker, your product and the serving directions on its label can make preparation feel less like another task.', 'Follow the directions on your Mako pack. Consider your total caffeine intake from matcha, coffee and other drinks when choosing a time that suits you.'] },
      { title: 'Make room to adjust.', paragraphs: ['Notice what is practical and enjoyable, rather than treating every missed day as a failure. If your schedule changes, move the habit with it.', 'Your daily ritual belongs alongside food, rest and movement. It does not need to become the centre of your day.'] },
    ] },
    { slug: 'matcha-meets-muscle', title: 'Matcha Meets Muscle', image: 'matcha', category: 'Ingredient guide', intro: 'Two ingredients, one drink. Get to know matcha and the context behind the combination.', sections: [
      { title: 'What is matcha?', paragraphs: ['Matcha is powdered green tea made from Camellia sinensis. The powder is mixed into a drink rather than steeped and removed like loose tea.', 'Matcha contains caffeine. The amount in a drink depends on the product and serving, so consider other sources of caffeine in your day and your own sensitivity.'] },
      { title: 'Why pair it with creatine?', paragraphs: ['Mako brings matcha and creatine monohydrate into one preparation. That makes the combination part of a daily ritual, while the two ingredients still have different properties.', 'Research about an individual ingredient is not the same as a clinical trial of the finished Mako formula. Study participants, dose and outcomes all matter when interpreting a finding.'] },
      { title: 'Find your way to drink it.', paragraphs: ['Use the serving and mixing directions on your pack. Choose a time that works for your routine, keeping caffeine in mind.', 'If you are unsure whether the ingredients suit you, seek personal guidance from a qualified health professional.'] },
    ], source: { label: 'NCCIH: Green tea', href: 'https://www.nccih.nih.gov/health/green-tea' } },
    { slug: '5g-explained', title: '5G: The Secret Explained', image: '5g', category: 'Ingredient guide', intro: 'The 5g refers to creatine monohydrate per scoop in the current Mako Daily formula.', sections: [
      { title: 'Meet creatine monohydrate.', paragraphs: ['Creatine is a compound involved in the body’s energy system. Creatine monohydrate is the form used in Mako Daily.', 'Ingredient research often looks at repeated, short bursts of high-intensity exercise alongside training. Results need to be read in the context of the study, rather than treated as a promise for every person.'] },
      { title: 'A serving is not a research result.', paragraphs: ['The current formula lists 5g of creatine monohydrate per scoop. Always check your own pack for its ingredient list and serving directions.', 'A dose printed on a label does not establish that a finished product has been clinically tested. The ingredients studied, duration, participants and measures used can differ.'] },
      { title: 'Keep the bigger routine in view.', paragraphs: ['Food, training and rest all form part of a routine. A supplement is one choice within that routine.', 'Follow your product label. If you have questions about suitability or how a supplement fits your circumstances, ask a qualified health professional.'] },
    ], source: { label: 'ISSN: Creatine position stand', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5469049/' } },
    { slug: 'daily-ritual', title: 'Rituals: Choosing What’s Best', image: 'rituals', category: 'Wellness & Lifestyle', intro: 'The best place to start is a moment that already feels like yours.', sections: [
      { title: 'Choose a familiar moment.', paragraphs: ['A daily ritual can be as simple as preparing a drink before you head out. It might belong with breakfast, after a walk or during a quiet pause.', 'Choose a time that fits your day and your caffeine preferences. There is no need to copy someone else’s schedule.'] },
      { title: 'Mix it your way.', paragraphs: ['Start with the serving directions on your product label and prepare your drink according to the pack instructions.', 'Keep your equipment clean and ready to use. Giving the preparation a regular place can make it easier to remember without turning it into a complicated system.'] },
      { title: 'Let consistency be flexible.', paragraphs: ['Some days will look different. Adjust your routine to fit, and return to it when it makes sense for you.', 'A little moment is still a moment. Enjoy the process of making space for yourself, alongside the other things that support your day.'] },
    ] },
  ],
};

export const bagToastCopy = { added: "Added to your bag", view: "View bag", close: "Dismiss bag message" };

export const checkoutFlowCopy = {
  ritualTag:'MAKE IT A RITUAL', journeyTag:'YOUR DAILY RITUAL', previewLabel:'Preview:', choose:'Choose your ritual', once:'One-time purchase', offer:'25% first-order offer applied', decrease:'Decrease', increase:'Increase', remove:'Remove', quantity:'Quantity', subscription:'Subscription', plan:'Your plan', planLabel:'Mako Daily purchase plan', subscribe:'Subscribe', buyOnce:'Buy once',
  bagTitle:'Your bag', close:'Close bag', empty:'Your next ritual starts here.', shop:'Explore Mako', subtotal:'Items total',
  contact:'Contact', email:'Email address', emailOptional:'Email address (optional)', contactHint:'You can also enter this at checkout.',
  checkout:'Continue to checkout', viewBag:'View full bag', drawerNote:'Review delivery in the next step.',
  information:'Information', shipping:'Shipping & review', confirmation:'Confirmation',
  continue:'Continue to shipping', edit:'Edit details', confirm:'Confirm order',
  shippingTitle:'Your delivery', method:'Standard delivery',
  shippingNote:'Shipping is included where shown in the item price. No additional charge is added in this preview.',
  estimate:'Delivery estimate will be confirmed when fulfilment is connected.',
  preview:'Preview order — no payment or shipment is created.',
  firstTitle:'Congratulations—enjoy your first matcha!', firstBody:'Welcome to your daily ritual. Your preview order is confirmed.',
  returningTitle:'Thank you for your order.', returningBody:'Your preview order is confirmed. Time to make a little space for matcha.',
  trackingTitle:'Your matcha journey', trackingNote:'Preview the delivery stages below. This is not live parcel tracking.',
  stages:['Confirmed','Preparing','On the way','Delivered'], previewNext:'Preview next stage', previewRestart:'Restart preview',
  firstRitualTitle:'Make your first cup your own.', firstRitual:['Start with the serving directions on your pack.','Mix according to the label instructions.','Take a moment. Enjoy your matcha ritual.'],
};

export const shopOfferCopy = { badge: '25% off' };
