import { useEffect } from 'react';

// Lightweight SEO helper - sets document title, meta description, and Open Graph tags
// directly via the DOM. Deliberately avoids adding a new dependency (e.g. react-helmet)
// that can't be installed/verified in this environment; this achieves the same result
// with zero extra packages and works identically in any React setup.
const setMeta = (name, content, isProperty = false) => {
  if (!content) return;
  const attr = isProperty ? 'property' : 'name';
  let tag = document.querySelector(`meta[${attr}="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

export default function useSEO({ title, description, image, canonical }) {
  useEffect(() => {
    if (title) document.title = `${title} | HEDONS`;
    setMeta('description', description);
    setMeta('og:title', title, true);
    setMeta('og:description', description, true);
    setMeta('og:image', image, true);
    setMeta('og:type', 'website', true);

    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonical);
    }
  }, [title, description, image, canonical]);
}
