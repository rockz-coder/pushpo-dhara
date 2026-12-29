/** The pictures of the website: file in scripts/website/pictures → text for Google and screen readers. */
export const PHOTOS: Record<string, string> = {
  'gate.jpg': 'Main gate of Pushpo Eco City',
  'highway.jpg': 'Elevated highway over green fields on the way to the Padma',
  'lake.jpg': 'Wooden walkway beside a calm lake at dusk',
  'duplex.jpg': 'Idea for a duplex home with a garden',
  'triplex.jpg': 'Idea for a triplex home in the evening',
  'villa.jpg': 'Idea for a villa beside the water',
  'condominium.jpg': 'Idea for a condominium with planted balconies',
  'site-gate.jpg': 'Main gate at the site of Pushpo Eco City, Sreenagar',
  'entry-road.jpg': 'Brick entry road with street lamps, Pushpo Eco City',
  'garden-gate.jpg': 'Garden at the Pushpo Eco City site',
  'terrace.jpg': 'Garden path to the café at the site',
  'site-road.jpg': 'Road and site office, Pushpo Eco City',
  'office.jpg': 'Design of the Pushpodhara office at Pushpo Eco City',
  'street.jpg': 'Idea for a residential street lined with trees',
  'model-city.webp': 'Model of Pushpo Eco City: homes, lakes, parks and the main avenue',
  'model-evening.webp': 'Model of Pushpo Eco City in the evening',
  'model-homes.webp': 'Model of homes along the lake in Pushpo Eco City',
  'model-sector-1.webp': 'Model of Sector 1: commercial and administrative zone',
  'model-sector-2.webp': 'Model of Sector 2: Pushpodhara Central Park',
  'model-sector-3.webp': 'Model of Sector 3: the stadium',
  'brochure-1.jpg': 'Brochure of Pushpo Eco City, page 1: cover',
  'brochure-2.jpg': 'Brochure of Pushpo Eco City, page 2: location and facilities',
  'brochure-3.jpg': 'Brochure of Pushpo Eco City, page 3: plot prices of July 2026',
  'brochure-4.jpg': 'Brochure of Pushpo Eco City, page 4: photos of the site and offices',
  'master-plan.jpg': 'Master plan of Pushpo Eco City with Sectors 1, 2 and 3',
  'map-1.jpg': 'Map of Sector 1, Pushpo Eco City, with blocks and plots',
  'map-2.jpg': 'Map of Sector 2, Pushpo Eco City, with blocks and plots',
  'map-3.jpg': 'Map of Sector 3, Pushpo Eco City, with blocks and plots',
  'people/moniruzzaman.jpg': 'Muhammad Moniruzzaman, Acting Chairman',
  'people/alinur.jpg': 'Syed Alinur Islam, Managing Director',
  'people/moyenuddin.jpg': 'Md. Moyenuddin Khan, Director, Finance',
  'people/hasebul.jpg': 'Md. Hasebul Haque, Director, Sales & Marketing',
  'people/enamul.webp': 'Md. Enamul Haque, Director',
  'people/julfiker.jpg': 'Mohammad Julfiker Ali, Director, IT',
  'people/atikur.jpg': 'Mohammad Atikur Rahman, Director, Welfare & Happiness',
  'people/tushar.jpg': 'Engr. Tushar Dewan, Director, Project Development',
  'people/reza.webp': 'Mohammad Ali Reza, Director, Research & Development',
  'people/mominul.jpg': 'Mohammad Mominul Islam, Director, Corporate Affairs',
  'people/masudur.jpg': 'Syed Masudur Rahman, Director, Foreign Affairs',
}
/** photo['gate'], photo['moniruzzaman'] … */
export const keyOf = (file: string) =>
  file
    .split('/')
    .pop()!
    .replace(/\.\w+$/, '')
