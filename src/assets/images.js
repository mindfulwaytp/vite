import ryne from './images/webp/ryneprofile.webp';
import chandra from './images/webp/chandraprofile.webp';
import mccall from './images/webp/mccallprofile.webp';
import paige from './images/webp/paigeprofile.webp';
import cheryl from './images/webp/cherylprofile.webp';
import mary from './images/webp/maryprofile.webp';
import julian from './images/webp/julianprofile.webp';
import emily from './images/webp/emilyprofile.webp';
import rachel from './images/webp/rachelprofile.webp';
import kate from './images/webp/kateprofile.webp';
import selina from './images/webp/selinaprofile.webp';
import justin from './images/webp/justinprofile.webp';
import kendra from './images/webp/kendraprofile.webp';
import michelle from './images/webp/michelleprofile.webp';
import julia from './images/webp/juliaprofile.webp';
import heley from './images/webp/heleyprofile.webp';
import kristina from './images/webp/kristinaprofile.webp';
import defaultImage from './images/provider-example.avif';


export const providerImages = {
  'Ryne Evans': ryne,
  'Chandra Lindeman': chandra,
  'James (McCall) Evans': mccall,
  'McCall Evans': mccall,
  'Paige Butkey': paige,
  'Cheryl Snider': cheryl,
  'Mary Baja': mary,
  'Julian Macke': julian,
  'Emily Hawkins': emily,
  'Kate Guild': kate,
  'Selina Rojas': selina,
  'Rachel Loch': rachel,
  'Justin Dahlquist': justin,
  'Kendra Locke': kendra,
  'Michelle Young': michelle,
  'Julia Tauben': julia,
  'Heley Babrak': heley,
  'Kristina Smart': kristina
}

// The photo to show for a provider: one uploaded in the admin page wins, then the
// photo bundled with the site under their name, then the placeholder.
export function providerPhoto(provider) {
  return provider?.photoUrl || providerImages[provider?.name] || defaultImage;
}
