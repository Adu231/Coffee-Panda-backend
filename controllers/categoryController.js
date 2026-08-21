import { Category } from '../models/Category.js';
import { isDbConnected } from '../config/db.js';

let initialCategories = [
  { id: 'cat_01', name: 'Hot Coffee', description: 'Freshly brewed espresso & artisan hot coffees', imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93', isActive: true, sortOrder: 1 },
  { id: 'cat_02', name: 'Iced Coffee & Frappes', description: 'Chilled iced beverages, lattes & blended frappes', imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c', isActive: true, sortOrder: 2 },
  { id: 'cat_03', name: 'Bakery & Pastries', description: 'Fresh croissants, muffins & oven-baked treats', imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a', isActive: true, sortOrder: 3 },
  { id: 'cat_04', name: 'Sandwiches & Wraps', description: 'Gourmet cafe sandwiches & toasted wraps', imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af', isActive: true, sortOrder: 4 },
  { id: 'cat_05', name: 'Desserts & Cakes', description: 'Decadent cakes, brownies & cafe desserts', imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587', isActive: true, sortOrder: 5 },
];

export const getCategories = async (req, res) => {
  try {
    let categories = [];
    if (isDbConnected()) {
      try {
        categories = await Category.find().sort({ sortOrder: 1 });
      } catch (_) {}
    }

    if (!categories || categories.length === 0) {
      categories = initialCategories;
    }

    res.json({ success: true, count: categories.length, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, description, imageUrl, sortOrder } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    let category;
    if (isDbConnected()) {
      try {
        category = await Category.create({ name, description, imageUrl, sortOrder });
      } catch (_) {}
    }

    if (!category) {
      category = {
        id: 'cat_' + Date.now(),
        name,
        description: description || '',
        imageUrl: imageUrl || '',
        isActive: true,
        sortOrder: sortOrder || initialCategories.length + 1,
      };
      initialCategories.push(category);
    }

    res.status(201).json({ success: true, message: 'Category created.', category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, imageUrl, isActive, sortOrder } = req.body;

    let category;
    if (isDbConnected()) {
      try {
        category = await Category.findByIdAndUpdate(
          id,
          { name, description, imageUrl, isActive, sortOrder },
          { new: true }
        );
      } catch (_) {}
    }

    if (!category) {
      const idx = initialCategories.findIndex((c) => c.id === id);
      if (idx !== -1) {
        initialCategories[idx] = { ...initialCategories[idx], name, description, imageUrl, isActive, sortOrder };
        category = initialCategories[idx];
      }
    }

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    res.json({ success: true, message: 'Category updated.', category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      try {
        await Category.findByIdAndDelete(id);
      } catch (_) {}
    }

    initialCategories = initialCategories.filter((c) => c.id !== id);

    res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
