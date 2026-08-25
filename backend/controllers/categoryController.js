const asyncHandler = require('../utils/asyncHandler');
const Category = require('../models/Category');
const Product = require('../models/Product');

// @route GET /api/categories
const getCategories = asyncHandler(async (req, res) => {
  const { includeInactive } = req.query;
  const query = includeInactive === 'true' ? {} : { isActive: true };
  const categories = await Category.find(query).sort({ sortOrder: 1, name: 1 });
  res.json({ categories });
});

// @route POST /api/categories (admin)
const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ category });
});

// @route PUT /api/categories/:id (admin)
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found.' });
  Object.assign(category, req.body);
  await category.save();
  res.json({ category });
});

// @route DELETE /api/categories/:id (admin)
const deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Product.countDocuments({ category: req.params.id });
  if (inUse > 0) {
    return res.status(400).json({
      message: `Cannot delete: ${inUse} product(s) still use this category. Reassign or deactivate it instead.`,
    });
  }
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found.' });
  await category.deleteOne();
  res.json({ message: 'Category deleted.' });
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
