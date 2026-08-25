import React, { useEffect, useRef, useState } from 'react';

// Wraps any content and adds the `in-view` class (see .reveal / .reveal-stagger in
// index.css) once it scrolls into the viewport, using IntersectionObserver rather than
// a scroll listener so it's cheap and doesn't run on every scroll frame.
// `as` lets the wrapper render as a semantic element (section, div, etc).
// `stagger` uses .reveal-stagger so direct children cascade in one after another.
const Reveal = ({ children, as: Tag = 'div', stagger = false, className = '', once = true }) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.unobserve(node);
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  return (
    <Tag ref={ref} className={`${stagger ? 'reveal-stagger' : 'reveal'} ${inView ? 'in-view' : ''} ${className}`}>
      {children}
    </Tag>
  );
};

export default Reveal;
