import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Product slug ID is required'],
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand name is required'],
      trim: true,
      index: true,
    },
    brandId: {
      type: String,
      required: [true, 'Brand ID is required'],
      trim: true,
      index: true,
    },
    image: {
      type: String,
      required: [true, 'Primary product image is required'],
    },
    images: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    originalPrice: {
      type: Number,
      required: [true, 'Original price is required'],
      min: [0, 'Original price cannot be negative'],
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    reviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    gender: {
      type: String,
      required: [true, 'Gender category is required'],
      enum: ['Men', 'Women', 'Unisex'],
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    fragranceFamily: {
      type: String,
      required: [true, 'Fragrance family is required'],
      trim: true,
      index: true,
    },
    mood: {
      type: String,
      required: [true, 'Mood is required'],
      trim: true,
    },
    topNotes: {
      type: [String],
      default: [],
    },
    heartNotes: {
      type: [String],
      default: [],
    },
    baseNotes: {
      type: [String],
      default: [],
    },
    longevity: {
      type: String,
      default: '8-10 Hours',
    },
    sillage: {
      type: String,
      default: 'Moderate',
    },
    occasion: {
      type: String,
      default: 'Versatile',
    },
    season: {
      type: String,
      default: 'All Seasons',
    },
    sizes: {
      type: [Number],
      default: [50, 100],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
    },
    stock: {
      type: Number,
      required: true,
      default: 35,
      min: [0, 'Stock cannot be negative'],
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    bestseller: {
      type: Boolean,
      default: false,
    },
    newArrival: {
      type: Boolean,
      default: false,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Keep inStock synchronized with stock quantity before saving
productSchema.pre('save', function (next) {
  this.inStock = this.stock > 0;
  next();
});

// Helper for bottle volume pricing (mirrors frontend calculation)
export const calculateSizePrice = (basePrice, size) => {
  if (size === 30) return Math.round(basePrice * 0.45);
  if (size === 50) return Math.round(basePrice * 0.65);
  if (size === 70 || size === 75 || size === 80) return Math.round(basePrice * 0.85);
  if (size === 100) return basePrice;
  if (size === 125 || size === 150) return Math.round(basePrice * 1.3);
  if (size === 200) return Math.round(basePrice * 1.6);
  return basePrice;
};

const Product = mongoose.model('Product', productSchema);

export default Product;
