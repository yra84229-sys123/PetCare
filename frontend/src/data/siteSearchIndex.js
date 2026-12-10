import { PET_CARE_TIPS } from './petCareTips';

const SERVICE_ITEMS = [
  { title: 'Physical Exam', subtitle: '1hr / $80 — Complete nose-to-tail health examination', keywords: 'checkup health exam vet', path: '/services', type: 'Service' },
  { title: 'Dental Care', subtitle: '1hr / $50 — Dental exam, cleaning, and polishing', keywords: 'teeth mouth cleaning', path: '/services', type: 'Service' },
  { title: 'Flea and Tick Control', subtitle: '1hr / $120 — Preventive parasite treatment', keywords: 'parasites fleas ticks protection', path: '/services', type: 'Service' },
  { title: 'Pet Nutrition', subtitle: '1hr / $100 — Balanced diet and nutrition plans', keywords: 'diet food weight', path: '/services', type: 'Service' },
  { title: 'Pet Food', subtitle: '30min / $20 — Dry food, wet food, treats, specialty diets', keywords: 'kibble treats diet', path: '/services', type: 'Service' },
  { title: 'Pet Accessories', subtitle: '30min / $15 — Collars, leashes, toys, cages, bedding', keywords: 'collar leash toy bed', path: '/services', type: 'Service' },
  { title: 'Health Products', subtitle: '45min / $30 — Vitamins, shampoos, first-aid supplies', keywords: 'vitamins shampoo medicine', path: '/services', type: 'Service' },
  { title: 'Pet Adoption', subtitle: '1hr / Free — Helping pets find loving homes', keywords: 'adopt puppy kitten rescue', path: '/services', type: 'Service' },
  { title: 'Training Supplies', subtitle: '30min / $10 — Clickers, pads, behavior guides', keywords: 'clicker pads training', path: '/services', type: 'Service' },
  { title: 'Pet Grooming', subtitle: '2hr / $50 — Full coat styling, trimming, and cleaning', keywords: 'haircut trim nail grooming', path: '/services', type: 'Service' },
  { title: 'Warm Bathing', subtitle: '1hr / $35 — Relaxing warm bath with pet-safe shampoo', keywords: 'bath wash shampoo', path: '/services', type: 'Service' },
  { title: 'Pet Vaccination', subtitle: '30min / $45 — Essential immunizations & tracking', keywords: 'vaccine shots rabies booster', path: '/services', type: 'Service' },
  { title: 'Pet Boarding', subtitle: '1 Day / $80 — Safe and comfortable overnight stays', keywords: 'hotel stay overnight boarding', path: '/services', type: 'Service' }
];

const PAGE_ITEMS = [
  { title: 'Home', subtitle: 'PawBuddy of Phnom Penh overview', keywords: 'home welcome main', path: '/', type: 'Page' },
  { title: 'Services', subtitle: 'Explore all veterinary, grooming & boarding services', keywords: 'services prices booking', path: '/services', type: 'Page' },
  { title: 'About us', subtitle: 'Our story, values, and pet care team', keywords: 'about story team values', path: '/about', type: 'Page' },
  { title: 'Location & hours', subtitle: '123 Street 271, Phnom Penh & opening hours', keywords: 'location map address hours open close', path: '/location', type: 'Page' },
  { title: 'Pet Care Tips', subtitle: '6 educational guides for happy, healthy paws', keywords: 'tips guide advice food safety routine training', path: '/pet-care-tips', type: 'Page' },
  { title: 'Contact', subtitle: 'Send a message or view emergency phone numbers', keywords: 'contact phone email message', path: '/contact', type: 'Page' },
  { title: 'Account / Login', subtitle: 'Sign in or manage your PawBuddy portal', keywords: 'login register account dashboard', path: '/login', type: 'Page' }
];

const TIP_ITEMS = PET_CARE_TIPS.map((tip) => ({
  title: `${tip.number}. ${tip.title}`,
  subtitle: tip.intro,
  keywords: [
    tip.title,
    ...tip.groups.map((g) => g.subtitle),
    ...tip.groups.flatMap((g) => g.items)
  ].join(' '),
  path: '/pet-care-tips',
  type: 'Pet Care Tip'
}));

export const SITE_SEARCH_INDEX = [...SERVICE_ITEMS, ...TIP_ITEMS, ...PAGE_ITEMS];

export function searchSite(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return SITE_SEARCH_INDEX.filter((item) => {
    const haystack = `${item.title} ${item.subtitle} ${item.keywords} ${item.type}`.toLowerCase();
    return haystack.includes(q);
  }).slice(0, 8);
}
