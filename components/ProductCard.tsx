

import React from 'react';
// @ts-ignore
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { Heart, ShoppingCart } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/helpers';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, addToWishlist, isInWishlist } = useCart();

  // Defensively handle cases where images or sizes might be null/undefined from the DB
  const safeImages = product.images || [];
  const safeSizes = product.sizes || [];
  const placeholderImage = 'https://placehold.co/400x400/e5e7eb/7f7f7f?text=No+Image';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: 1,
        size: safeSizes[0] || 'One Size',
        image: safeImages[0] || placeholderImage
    });
  }

  const handleAddToWishlist = (e: React.MouseEvent) => {
      e.preventDefault();
      addToWishlist({
          productId: product.id,
          productName: product.name,
          price: product.price,
          image: safeImages[0] || placeholderImage
      });
  }

  const isFavorited = isInWishlist(product.id);

  const MotionDiv = motion.div as any;

  return (
    <MotionDiv whileHover={{ y: -8 }} className="h-full">
        <Link to={`/product/${product.id}`} className="group block h-full flex flex-col overflow-hidden rounded-lg border border-gray-200 hover:shadow-lg transition-shadow duration-300">
        <div className="relative">
            <img
            src={safeImages[0] || placeholderImage}
            alt={product.name}
            className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={handleAddToWishlist} className={`p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white text-gray-600`}>
                    <Heart size={18} className={`transition-colors ${isFavorited ? 'text-red-500 fill-current' : ''}`}/>
                </button>
                <button onClick={handleAddToCart} className="p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white text-gray-600">
                    <ShoppingCart size={18} />
                </button>
            </div>
        </div>
        <div className="p-4 bg-white flex-grow flex flex-col">
            <p className="text-xs text-gray-500">{product.category}</p>
            <h3 className="mt-1 text-sm font-medium text-gray-900 truncate flex-grow">{product.name}</h3>
            <p className="mt-2 text-base font-semibold text-gray-900">{formatCurrency(product.price)}</p>
        </div>
        </Link>
    </MotionDiv>
  );
};

export default ProductCard;