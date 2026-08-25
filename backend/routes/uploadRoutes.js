const multer = require('multer');
const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { saveFile } = require('../utils/storage');
const asyncHandler = require('../utils/asyncHandler');

// Files are buffered in memory, then handed to the storage abstraction (cloud or disk) -
// this is what makes swapping storage backends a config change, not a code change.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Only image files (jpg, png, webp, gif) are allowed.'));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// @route POST /api/upload  (admin) - accepts up to 6 images, field name "images"
router.post(
  '/',
  protect,
  adminOnly,
  upload.array('images', 6),
  asyncHandler(async (req, res) => {
    if (!req.files?.length) return res.status(400).json({ message: 'No files uploaded.' });
    const urls = await Promise.all(req.files.map(saveFile));
    res.status(201).json({ urls });
  })
);

module.exports = router;
