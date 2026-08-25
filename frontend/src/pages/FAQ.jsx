import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';

const FAQ = () => {
  const settings = useSettings();
  const [open, setOpen] = useState(0);

  const faqs = [
    { q: 'What payment methods do you accept?', a: 'Currently Cash on Delivery (COD) nationwide. Online payment options will be added in future.' },
    { q: 'How long does delivery take?', a: settings?.deliveryEstimate ? `Delivery typically takes ${settings.deliveryEstimate}.` : 'Delivery estimates are configured by the store — check the Shipping Policy page.' },
    { q: 'What is your return policy?', a: settings?.returnPolicy || 'See our Return & Exchange Policy page.' },
    { q: 'How do I know my size?', a: 'Check our Size Guide page for measurements by size.' },
    { q: 'Can I change or cancel my order?', a: 'Contact us via WhatsApp or the Contact page as soon as possible after placing your order.' },
  ];

  return (
    <div className="container-hedons py-16 max-w-2xl">
      <p className="care-tag text-stone mb-3">Help</p>
      <h1 className="font-display text-4xl mb-8">Frequently Asked Questions</h1>
      <div className="stitch-line divide-y divide-line/10">
        {faqs.map((f, i) => (
          <div key={i} className="py-4">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="flex justify-between items-center w-full text-left">
              <span className="font-display text-lg">{f.q}</span>
              <span className="text-stone">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && <p className="text-stone text-sm mt-3 leading-relaxed">{f.a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
