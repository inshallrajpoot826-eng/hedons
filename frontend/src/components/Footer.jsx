import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

const Footer = () => {
  const settings = useSettings();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) setSubscribed(true);
  };

  return (
    <footer className="bg-ink text-ivory mt-24">
      <div className="container-hedons py-14 grid grid-cols-2 md:grid-cols-5 gap-10">
        <div className="col-span-2">
          <p className="font-display text-2xl tracking-widest2 mb-3">{settings?.storeName || 'HEDONS'}</p>
          <p className="text-sm text-stone max-w-xs mb-5">
            Defined by the way you wear it. Modern essentials for the modern man, designed and shipped across Pakistan.
          </p>
          {subscribed ? (
            <p className="care-tag !border-rust text-rustLight">Subscribed — welcome to HEDONS.</p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex max-w-xs">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                placeholder="Your email"
                className="bg-transparent border border-stone/40 px-3 py-2 text-sm flex-1 outline-none focus:border-ivory"
              />
              <button type="submit" className="care-tag bg-ivory text-ink px-4">
                Join
              </button>
            </form>
          )}
        </div>

        <div>
          <p className="care-tag !border-0 !p-0 text-stone mb-4">Shop</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/shop?category=new-arrivals" className="hover:text-rustLight">New Arrivals</Link></li>
            <li><Link to="/shop?category=t-shirts" className="hover:text-rustLight">T-Shirts</Link></li>
            <li><Link to="/shop?category=jeans" className="hover:text-rustLight">Jeans</Link></li>
            <li><Link to="/shop?category=sale" className="hover:text-rustLight">Sale</Link></li>
          </ul>
        </div>

        <div>
          <p className="care-tag !border-0 !p-0 text-stone mb-4">Help</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/contact" className="hover:text-rustLight">Contact</Link></li>
            <li><Link to="/shipping-policy" className="hover:text-rustLight">Shipping</Link></li>
            <li><Link to="/return-policy" className="hover:text-rustLight">Returns</Link></li>
            <li><Link to="/size-guide" className="hover:text-rustLight">Size Guide</Link></li>
            <li><Link to="/faq" className="hover:text-rustLight">FAQ</Link></li>
          </ul>
        </div>

        <div>
          <p className="care-tag !border-0 !p-0 text-stone mb-4">Company</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-rustLight">About</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-rustLight">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-rustLight">Terms</Link></li>
            {settings?.socialLinks?.instagram && (
              <li><a href={settings.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-rustLight">Instagram</a></li>
            )}
            {settings?.socialLinks?.facebook && (
              <li><a href={settings.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-rustLight">Facebook</a></li>
            )}
            {settings?.socialLinks?.tiktok && (
              <li><a href={settings.socialLinks.tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-rustLight">TikTok</a></li>
            )}
          </ul>
        </div>
      </div>

      <div className="stitch-line !border-stone/20">
        <div className="container-hedons py-5 text-xs text-stone flex flex-col md:flex-row justify-between gap-2">
          <span>© {new Date().getFullYear()} {settings?.storeName || 'HEDONS'}. All rights reserved.</span>
          <span>Made for Pakistan · Cash on Delivery available nationwide</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
