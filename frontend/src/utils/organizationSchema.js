// Structured data built only from verified information already published on
// the site (Footer.jsx / AboutUs.jsx / FAQSection.jsx). No opening hours,
// coordinates, social profiles, branches, reviews or statistics are invented.
export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'AutomotiveBusiness',
  name: 'Breeze CarDealership',
  url: 'https://www.breezecarsale.co.zw',
  telephone: '+263 771716547',
  email: 'breezecardealership@gmail.com',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Gweru',
    addressCountry: 'ZW',
  },
};
