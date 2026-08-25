import React from 'react';
import { useSettings } from '../context/SettingsContext';

const COPY = {
  shipping: {
    title: 'Shipping Policy',
    body: (s) => [
      `Standard shipping fee: Rs. ${s?.shippingFee ?? '—'}.`,
      `Free shipping on orders above Rs. ${s?.freeShippingThreshold ?? '—'}.`,
      `Estimated delivery: ${s?.deliveryEstimate || 'Not yet configured.'}`,
    ],
  },
  returns: {
    title: 'Return & Exchange Policy',
    body: (s) => [s?.returnPolicy || 'Return policy not yet configured in Admin Settings.'],
  },
  privacy: {
    title: 'Privacy Policy',
    body: () => [
      'Placeholder: replace with your actual privacy policy covering what customer data HEDONS collects (account details, order history, shipping addresses) and how it is used and protected.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: () => [
      'Placeholder: replace with your actual terms of sale, covering order acceptance, pricing, and usage of the website.',
    ],
  },
};

const PolicyPage = ({ type }) => {
  const settings = useSettings();
  const content = COPY[type];

  return (
    <div className="container-hedons py-16 max-w-2xl">
      <p className="care-tag text-stone mb-3">Policy</p>
      <h1 className="font-display text-4xl mb-8">{content.title}</h1>
      <div className="space-y-4 text-stone leading-relaxed text-[15px]">
        {content.body(settings).map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </div>
  );
};

export default PolicyPage;
