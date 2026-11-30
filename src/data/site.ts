import { siGithub, siGoogleplay, siYoutube } from 'simple-icons';
import type { IconName } from './icons';

// The address is kept base64-encoded everywhere (source and HTML) to keep it
// away from scrapers. It is decoded only when someone copies it or opens their
// mail app (see the inline script in layouts/Base.astro).
// To change it: printf 'you@example.com' | base64
const mail = 'Y29udGFjdEB0aGVieXRlYXJyYXkub3Jn';

export const site = {
  name: 'The Byte Array',
  title: 'The Byte Array',
  tagline: 'Convertit and Convertit Pro for Android',
  description:
    'The Byte Array makes Convertit and Convertit Pro, Android apps that convert and compress audio, video and images on your phone. Our apps have no ads, no tracking and no accounts.',
  locale: 'en',
  mail,
  /** Written-out form of the address, safe to show in the page. */
  emailDisplay: 'contact at thebytearray dot org',
  license: {
    name: 'GPL-3.0',
    url: 'https://www.gnu.org/licenses/gpl-3.0.html',
  },
  github: 'https://github.com/thebytearray',
  youtube: 'https://www.youtube.com/@thebytearray',
  /** Source of this website. */
  repo: 'https://github.com/thebytearray/thebytearray.org',
  /** The registered company, as listed at Companies House. Shown in the footer. */
  company: {
    name: 'The Byte Array Ltd',
    number: '16581435',
    jurisdiction: 'England and Wales',
    office: '124-128 City Road, London, England, EC1V 2NX',
    /** The same office split into parts, for schema.org `PostalAddress`. */
    address: { street: '124-128 City Road', city: 'London', postcode: 'EC1V 2NX', country: 'GB' },
    url: 'https://find-and-update.company-information.service.gov.uk/company/16581435',
  },
  /** Topics for search engines (schema.org `knowsAbout`). */
  topics: ['Mobile apps', 'Android', 'Privacy', 'Open source', 'Developer tools'],
};

export const nav = [
  { label: 'Apps', href: '/apps/' },
  { label: 'Guides', href: '/guides/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'About', href: '/about/' },
];

/** Shown in the header as a button, apart from the section links. */
export const contactLink = { label: 'Contact', href: '/contact/' };

/** Pages offered by the search palette besides the header links. */
export const morePages = [
  contactLink,
  { label: 'Open source', href: '/open-source/' },
  { label: 'Downloads', href: '/downloads/' },
  { label: 'Legal', href: '/legal/' },
];

/** Simple Icons paths for the brand logos used on the site. */
export const brands = {
  github: siGithub.path,
  googlePlay: siGoogleplay.path,
  youtube: siYoutube.path,
};

export interface SocialLink {
  label: string;
  /** Text shown on the chip. */
  handle: string;
  href: string;
  icon: IconName;
  /** Simple Icons path for a brand logo; used instead of `icon` when set. */
  brand?: string;
  /** Base64-encoded email address; makes the chip copy the decoded address on click. */
  mail?: string;
  /** Show as a chip in the home page contact section. */
  hero?: boolean;
}

export const socials: SocialLink[] = [
  { label: 'GitHub', handle: 'thebytearray', href: site.github, icon: 'code', brand: brands.github, hero: true },
  {
    label: 'YouTube',
    handle: '@thebytearray',
    href: site.youtube,
    icon: 'play_arrow',
    brand: brands.youtube,
    hero: true,
  },
  { label: 'Email', handle: 'Copy email', href: '', icon: 'mail', mail, hero: true },
];

export interface TeamMember {
  name: string;
  role: string;
  bio?: string;
  github?: string;
  website?: string;
  avatar?: string;
}

export const team: TeamMember[] = [
  {
    name: 'Tamim',
    role: 'Director and product engineer',
    bio: 'Building software and sharing what I learn along the way.',
    github: 'https://github.com/codewithtamim',
    website: 'https://codewithtamim.dev/',
    avatar: 'https://github.com/codewithtamim.png',
  },
  {
    name: 'Bat',
    role: 'Chief operating officer',
    bio: 'Handles communication, including customer support.',
  },
  {
    name: 'Shafin',
    role: 'QA intern',
    bio: 'Responsible for testing and quality assurance across all of our apps.',
    github: 'https://github.com/Kazi-Shafin',
  },
];

export const workAreas: { title: string; description: string; icon: IconName }[] = [
  {
    title: 'Developer tools',
    description: "Command-line apps, build tools and utilities that take repetitive work off your hands.",
    icon: 'code',
  },
  {
    title: 'Libraries and packages',
    description:
      'Documented packages for common problems, in several programming languages, that you can reuse in your projects.',
    icon: 'folder_code',
  },
  {
    title: 'Applications',
    description:
      'Everyday apps that keep your data on your device, with short privacy policies you can read in minutes.',
    icon: 'apps',
  },
];
