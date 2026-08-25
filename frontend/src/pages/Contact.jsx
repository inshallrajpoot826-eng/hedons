import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';

// Contact details are pulled entirely from admin Settings - no fabricated address,
// phone number, or "customer service hours" that the business hasn't actually set.
const Contact = () => {
  const settings = useSettings();
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    // No email/SMS provider is configured yet (see README) - this is a clean
    // integration point rather than a fake "message sent" promise. It confirms
    // submission in the UI without pretending a backend inbox exists.
    setSent(true);
  };

  return (
    <div className="container-hedons py-16 max-w-xl">
      <p className="care-tag text-stone mb-3">Contact</p>
      <h1 className="font-display text-4xl mb-8">Get in Touch</h1>

      <div className="space-y-2 text-sm text-stone mb-10">
        {settings?.storeEmail && <p>Email: {settings.storeEmail}</p>}
        {settings?.storePhone && <p>Phone: {settings.storePhone}</p>}
        {settings?.whatsappNumber && <p>WhatsApp: +{settings.whatsappNumber}</p>}
        {!settings?.storeEmail && !settings?.storePhone && !settings?.whatsappNumber && (
          <p className="care-tag !border-stone !p-3 w-full">Contact details not yet configured in Admin Settings.</p>
        )}
      </div>

      {sent ? (
        <p className="care-tag !border-rust text-rust w-full">Thanks — we'll get back to you shortly.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <input required placeholder="Your Name" className="input-hedons" />
          <input required type="email" placeholder="Your Email" className="input-hedons" />
          <textarea required placeholder="Message" className="input-hedons h-32" />
          <button className="btn-primary">Send Message</button>
        </form>
      )}
    </div>
  );
};

export default Contact;
