const asyncHandler = require('../utils/asyncHandler');
const Settings = require('../models/Settings');

const getOrCreateSettings = async () => {
  let settings = await Settings.findOne({ singleton: 'main' });
  if (!settings) settings = await Settings.create({ singleton: 'main' });
  return settings;
};

// @route GET /api/settings (public - storefront needs this for announcement bar, WhatsApp, shipping display)
const getSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  res.json({ settings });
});

// @route PUT /api/settings (admin)
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  Object.assign(settings, req.body);
  await settings.save();
  res.json({ settings });
});

module.exports = { getSettings, updateSettings, getOrCreateSettings };
