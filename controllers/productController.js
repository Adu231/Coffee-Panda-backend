import { Product } from '../models/Product.js';
import { isDbConnected } from '../config/db.js';

let initialProducts = [
  {
    id: 'prod_01',
    name: 'Panda Signature Caramel Macchiato',
    description: 'Fresh espresso combined with vanilla syrup, steamed milk, and rich caramel drizzle.',
    category: 'cat_01',
    categoryName: 'Hot Coffee',
    price: 4.99,
    discountPrice: 4.29,
    imageUrl: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2',
    isAvailable: true,
    isFeatured: true,
    preparationTimeMinutes: 10,
  },
  {
    id: 'prod_02',
    name: 'Iced Hazelnut Latte',
    description: 'Double espresso shot with creamy milk, hazelnut syrup over ice cubes.',
    category: 'cat_02',
    categoryName: 'Iced Coffee & Frappes',
    price: 5.49,
    discountPrice: 0,
    imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c',
    isAvailable: true,
    isFeatured: true,
    preparationTimeMinutes: 8,
  },
  {
    id: 'prod_03',
    name: 'Classic Butter Croissant',
    description: 'Flaky, golden-brown flaky French pastry made with premium cultured butter.',
    category: 'cat_03',
    categoryName: 'Bakery & Pastries',
    price: 3.25,
    discountPrice: 2.99,
    imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a',
    isAvailable: true,
    isFeatured: false,
    preparationTimeMinutes: 5,
  },
  {
    id: 'prod_04',
    name: 'Smoked Turkey & Swiss Panini',
    description: 'Toasted ciabatta bread stuffed with sliced smoked turkey breast, melted Swiss cheese & pesto.',
    category: 'cat_04',
    categoryName: 'Sandwiches & Wraps',
    price: 7.99,
    discountPrice: 0,
    imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af',
    isAvailable: true,
    isFeatured: true,
    preparationTimeMinutes: 12,
  },
  {
    id: 'prod_05',
    name: 'Belgian Dark Chocolate Cake Slice',
    description: 'Rich 70% dark chocolate multi-layered sponge cake served with fresh berries.',
    category: 'cat_05',
    categoryName: 'Desserts & Cakes',
    price: 5.99,
    discountPrice: 5.49,
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587',
    isAvailable: true,
    isFeatured: true,
    preparationTimeMinutes: 5,
  },
];

export const getProducts = async (req, res) => {
  try {
    const { category, isAvailable, search } = req.query;
    let products = [];

    if (isDbConnected()) {
      try {
        let query = {};
        if (category) query.category = category;
        if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';
        if (search) query.name = { $regex: search, $options: 'i' };
        products = await Product.find(query).populate('category', 'name');
      } catch (_) {}
    }

    if (!products || products.length === 0) {
      products = initialProducts;
      if (category) {
        products = products.filter((p) => p.category === category || p.categoryName === category);
      }
      if (isAvailable !== undefined) {
        const flag = isAvailable === 'true';
        products = products.filter((p) => p.isAvailable === flag);
      }
      if (search) {
        const q = search.toLowerCase();
        products = products.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
      }
    }

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    let product;
    if (isDbConnected()) {
      try {
        product = await Product.findById(id).populate('category', 'name');
      } catch (_) {}
    }

    if (!product) {
      product = initialProducts.find((p) => p.id === id);
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, description, category, price, discountPrice, imageUrl, isAvailable, isFeatured, preparationTimeMinutes } = req.body;
    if (!name || !category || price === undefined) {
      return res.status(400).json({ success: false, message: 'Name, category, and price are required.' });
    }

    let product;
    if (isDbConnected()) {
      try {
        product = await Product.create({
          name,
          description,
          category,
          price,
          discountPrice: discountPrice || 0,
          imageUrl: imageUrl || 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085',
          isAvailable: isAvailable !== undefined ? isAvailable : true,
          isFeatured: !!isFeatured,
          preparationTimeMinutes: preparationTimeMinutes || 10,
        });
      } catch (_) {}
    }

    if (!product) {
      product = {
        id: 'prod_' + Date.now(),
        name,
        description: description || '',
        category,
        price: Number(price),
        discountPrice: Number(discountPrice || 0),
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085',
        isAvailable: isAvailable !== undefined ? isAvailable : true,
        isFeatured: !!isFeatured,
        preparationTimeMinutes: Number(preparationTimeMinutes || 10),
      };
      initialProducts.push(product);
    }

    res.status(201).json({ success: true, message: 'Food item created.', product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let product;
    if (isDbConnected()) {
      try {
        product = await Product.findByIdAndUpdate(id, req.body, { new: true });
      } catch (_) {}
    }

    if (!product) {
      const idx = initialProducts.findIndex((p) => p.id === id);
      if (idx !== -1) {
        initialProducts[idx] = { ...initialProducts[idx], ...req.body };
        product = initialProducts[idx];
      }
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, message: 'Product updated successfully.', product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      try {
        await Product.findByIdAndDelete(id);
      } catch (_) {}
    }

    initialProducts = initialProducts.filter((p) => p.id !== id);

    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    let product;
    if (isDbConnected()) {
      try {
        product = await Product.findById(id);
        if (product) {
          product.isAvailable = !product.isAvailable;
          await product.save();
        }
      } catch (_) {}
    }

    if (!product) {
      const p = initialProducts.find((item) => item.id === id);
      if (p) {
        p.isAvailable = !p.isAvailable;
        product = p;
      }
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({
      success: true,
      message: `Product is now ${product.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}.`,
      isAvailable: product.isAvailable,
      product,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
