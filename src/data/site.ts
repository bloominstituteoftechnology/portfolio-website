export const CONTACT = {
  email: 'tytus.felbor@icloud.com',
  phone: '+48 515 426 660',
  phoneHref: 'tel:+48515426660',
  linkedin: 'https://www.linkedin.com/in/tytusfelbor/',
  github: 'https://github.com/TFelbor',
  substack: 'https://substack.com/@tytusfelbor',
} as const;

/** Prefix an in-site path with the configured base (`/portfolio-website`). */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const rest = path.replace(/^\/+/, '');
  return `${base}/${rest}`;
}
