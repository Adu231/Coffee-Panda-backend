import { Category } from '../models/Category.js';

// GET /api/categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ sortOrder: 1 });
    return res.json({ success: true, count: categories.length, categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/categories (Admin Only)
export const createCategory = async (req, res) => {
  try {
    const { name, description, imageUrl, sortOrder } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description || '',
      imageUrl: imageUrl || '',
      isActive: true,
      sortOrder: sortOrder || 0,
    });

    console.log(`[Category API] Category created in MongoDB Atlas! | ID: ${category._id}`);
    return res.status(201).json({ success: true, message: 'Category created successfully.', category });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/categories/:id (Admin Only)
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findByIdAndUpdate(id, req.body, { new: true });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    return res.json({ success: true, message: 'Category updated successfully.', category });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/categories/:id (Admin Only)
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    return res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
