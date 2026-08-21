import { Product } from '../models/Product.js';

// GET /api/products
export const getProducts = async (req, res) => {
  try {
    const { category, isAvailable, search } = req.query;
    let query = {};
    if (category) query.category = category;
    if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';
    if (search) query.name = { $regex: search, $options: 'i' };

    const products = await Product.find(query).populate('category', 'name');
    return res.json({ success: true, count: products.length, products });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/products/:id
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).populate('category', 'name');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    return res.json({ success: true, product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/products (Admin Only)
export const createProduct = async (req, res) => {
  try {
    const { name, description, category, price, discountPrice, imageUrl, preparationTimeMinutes } = req.body;
    if (!name || !category || price === undefined) {
      return res.status(400).json({ success: false, message: 'Name, category, and price are required.' });
    }

    const product = await Product.create({
      name: name.trim(),
      description: description || '',
      category,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : 0,
      imageUrl: imageUrl || '',
      isAvailable: true,
      preparationTimeMinutes: preparationTimeMinutes ? Number(preparationTimeMinutes) : 10,
    });

    console.log(`[Product API] Product created in MongoDB Atlas! | ID: ${product._id}`);
    return res.status(201).json({ success: true, message: 'Product created successfully.', product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/products/:id (Admin Only)
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedProduct = await Product.findByIdAndUpdate(id, req.body, { new: true });
    if (!updatedProduct) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    return res.json({ success: true, message: 'Product updated successfully.', product: updatedProduct });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/products/:id (Admin Only)
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    return res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/products/:id/toggle-availability (Admin Only)
export const toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    product.isAvailable = !product.isAvailable;
    await product.save();

    return res.json({ success: true, message: 'Availability updated.', isAvailable: product.isAvailable });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
