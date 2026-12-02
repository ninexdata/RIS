// Contact data and switches. Change things here, not in the pages.

export const NAME = 'RIS servis';
export const PHONE_E164 = '+381605153694';
export const PHONE_DISPLAY = '060 515 3694';

export const telHref = `tel:${PHONE_E164}`;
// Opens a Viber chat with this number when Viber is installed.
export const viberHref = `viber://chat?number=${encodeURIComponent(PHONE_E164)}`;

export const ADDRESS = {
  street: 'Druga novogradska bb',
  place: 'Vrbovno',
  postal: '11564',
  area: 'Lazarevac',
};
export const ADDRESS_LINE = `${ADDRESS.street}, ${ADDRESS.postal} ${ADDRESS.place}`;
// Opens Google Maps directions. No map is embedded, so the site sets no cookies.
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Auto servis RIS, ${ADDRESS.street}, ${ADDRESS.place}`)}`;

// Working hours. Days: 1 = Monday ... 7 = Sunday.
export const HOURS = { text: 'Ponedeljak do subota, 9 do 17 h', days: [1, 2, 3, 4, 5, 6], open: 9, close: 17 };

export const INSTAGRAM = 'https://www.instagram.com/auto_servis_ris/';
export const FACEBOOK = 'https://www.facebook.com/autoservisris/';

// Before and after photos of real jobs. Put the files in public/radovi/ and list them here.
// Empty list = the section is hidden.
// Example: { before: '/radovi/branik-pre.jpg', after: '/radovi/branik-posle.jpg', label: 'Prednji branik, varenje i farbanje' }
export const PHOTOS: { before: string; after: string; label: string }[] = [];

// Shown in the footer and the privacy policy. mb and pib appear only when filled in.
export const FIRM: { name: string; owner: string; mb?: string; pib?: string } = { name: 'Auto servis RIS', owner: 'Igor Petreski' };

// Years of experience, shown on the home page.
export const EXPERIENCE = 15;
