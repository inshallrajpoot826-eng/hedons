import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const SettingsContext = createContext(null);

const DEFAULTS = {
  storeName: 'HEDONS',
  announcementBar: 'Free delivery on orders above PKR 4,999',
  whatsappNumber: '',
  shippingFee: 250,
  freeShippingThreshold: 5000,
  deliveryEstimate: '3-6 working days across Pakistan',
  returnPolicy: '',
  socialLinks: {},
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULTS);

  useEffect(() => {
    api
      .get('/settings')
      .then(({ data }) => setSettings(data.settings))
      .catch(() => {
        // Fall back to sensible defaults if the settings endpoint is unreachable,
        // rather than breaking the whole storefront.
      });
  }, []);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => useContext(SettingsContext);
