import mongoose from 'mongoose';
import Product from '../models/Product.js';

/**
 * @desc    Fetch all perfumes from MongoDB with optional filtering and sorting
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      gender,
      brand,
      brandId,
      category,
      family,
      mood,
      minPrice,
      maxPrice,
      minRating,
      special,
      sort,
    } = req.query;

    const query = {};

    if (gender && gender.toLowerCase() !== 'all') {
      query.gender = new RegExp(`^${gender.trim()}$`, 'i');
    }

    if (brand) {
      const brands = brand.split(',').map((b) => b.trim()).filter(Boolean);
      if (brands.length > 0) {
        query.brand = { $in: brands.map((b) => new RegExp(`^${b}$`, 'i')) };
      }
    }

    if (brandId) {
      query.brandId = brandId.trim().toLowerCase();
    }

    if (category) {
      query.category = new RegExp(`^${category.trim()}$`, 'i');
    }

    if (family) {
      const families = family.split(',').map((f) => f.trim()).filter(Boolean);
      if (families.length > 0) {
        query.fragranceFamily = { $in: families.map((f) => new RegExp(`^${f}$`, 'i')) };
      }
    }

    if (mood) {
      query.mood = new RegExp(mood.trim(), 'i');
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice !== undefined && minPrice !== '') query.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') query.price.$lte = Number(maxPrice);
    }

    if (minRating) {
      query.rating = { $gte: Number(minRating) };
    }

    if (special === 'bestsellers') {
      query.bestseller = true;
    } else if (special === 'new') {
      query.newArrival = true;
    } else if (special === 'featured') {
      query.featured = true;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { brand: regex },
        { category: regex },
        { fragranceFamily: regex },
        { mood: regex },
        { topNotes: regex },
        { heartNotes: regex },
        { baseNotes: regex },
      ];
    }

    let sortOption = { bestseller: -1, reviews: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'rating') sortOption = { rating: -1, reviews: -1 };
    else if (sort === 'newest') sortOption = { newArrival: -1, createdAt: -1 };

    const products = await Product.find(query).sort(sortOption).lean();

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch single perfume by slug ID or MongoDB ObjectId
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const filter = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { id }] }
      : { id };

    const product = await Product.findOne(filter).lean();

    if (!product) {
      res.status(404);
      return next(new Error('Perfume product not found.'));
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};
