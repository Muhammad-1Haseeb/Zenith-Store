


import React, { useState, useMemo } from 'react';
// @ts-ignore
import { useParams } from 'react-router-dom';
import { useProducts, useGeneralState } from '../contexts/AppContext';
import { useCart } from '../contexts/CartContext';
import { Product } from '../types';
import { ProductDetailSkeleton } from '../components/Skeletons';
import Button from '../components/Button';
import ProductCard from '../components/ProductCard';
import { Heart, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/helpers';

const ProductDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { products } = useProducts();
    const { loading } = useGeneralState();
    const { addToCart, addToWishlist, isInWishlist } = useCart();
    
    const product = useMemo(() => products.find(p => p.id === id), [id, products]);

    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [mainImage, setMainImage] = useState<string | null>(null);

    // Defensively handle cases where images or sizes might be null/undefined from the DB
    const safeImages = product?.images || [];
    const safeSizes = product?.sizes || [];
    const placeholderImage = 'https://placehold.co/800x800/e5e7eb/7f7f7f?text=No+Image';

    React.useEffect(() => {
        if (product) {
            if (safeSizes.length > 0 && !selectedSize) {
                setSelectedSize(safeSizes[0]);
            }
            if (safeImages.length > 0 && !mainImage) {
                setMainImage(safeImages[0]);
            }
        }
    }, [product, selectedSize, mainImage, safeImages, safeSizes]);
    
    const handleAddToCart = () => {
        if (!product) return;
        if (safeSizes.length > 0 && !selectedSize) {
            toast.error('Please select a size.');
            return;
        }
        addToCart({
            productId: product.id,
            productName: product.name,
            price: product.price,
            quantity: 1,
            size: selectedSize || 'One Size',
            image: safeImages[0] || placeholderImage
        });
    };

    const handleAddToWishlist = () => {
        if (!product) return;
        addToWishlist({
            productId: product.id,
            productName: product.name,
            price: product.price,
            image: safeImages[0] || placeholderImage
        });
    }

    const recommendations = useMemo(() => {
        if (!product) return [];
        return products
            .filter(p => p.id !== product.id && p.category === product.category)
            .slice(0, 4);
    }, [product, products]);

    if (loading) return <ProductDetailSkeleton />;
    if (!product) return <div className="text-center py-20">Product not found.</div>;
    
    const currentImage = mainImage || (safeImages.length > 0 ? safeImages[0] : placeholderImage);
    const MotionImg = motion.img as any;

    return (
        <div className="container mx-auto px-4 md:px-6 py-12">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
                {/* Image Gallery */}
                <div>
                    <div className="aspect-square w-full overflow-hidden rounded-lg border border-gray-200 mb-4">
                        <MotionImg 
                            key={currentImage}
                            src={currentImage} 
                            alt={product.name} 
                            className="w-full h-full object-cover"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                        {safeImages.map((img, index) => (
                            <button key={index} onClick={() => setMainImage(img)} className={`aspect-square w-full rounded-md overflow-hidden border-2 transition-colors ${img === currentImage ? 'border-gray-900' : 'border-transparent hover:border-gray-300'}`}>
                                <img src={img} alt={`${product.name} thumbnail ${index + 1}`} className="w-full h-full object-cover"/>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Product Info */}
                <div>
                    <p className="text-sm font-medium text-gray-500">{product.category}</p>
                    <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mt-2">{product.name}</h1>
                    <p className="text-3xl font-bold mt-4">{formatCurrency(product.price)}</p>

                    <div className="mt-6">
                        <h3 className="text-sm font-medium text-gray-900">Description</h3>
                        <p className="text-gray-600 mt-2 whitespace-pre-wrap">{product.description || 'No description available.'}</p>
                    </div>

                    {safeSizes.length > 0 && (
                        <div className="mt-6">
                            <h3 className="text-sm font-medium text-gray-900">Size</h3>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {safeSizes.map(size => (
                                    <button
                                        key={size}
                                        onClick={() => setSelectedSize(size)}
                                        className={`px-4 py-2 text-sm border rounded-md transition-colors ${selectedSize === size ? 'bg-gray-900 text-white border-gray-900' : 'hover:bg-gray-100'}`}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="mt-8 flex gap-4">
                        <Button onClick={handleAddToCart} className="flex-1 py-3" disabled={safeSizes.length > 0 && !selectedSize}>
                            <ShoppingCart className="mr-2 h-5 w-5"/> Add to Cart
                        </Button>
                        <Button onClick={handleAddToWishlist} variant="secondary" className="py-3">
                            <Heart className={`mr-2 h-5 w-5 transition-colors ${isInWishlist(product.id) ? 'text-red-500 fill-current' : ''}`}/> Wishlist
                        </Button>
                    </div>
                </div>
            </div>

            {/* Recommendations */}
            {recommendations.length > 0 && (
                <div className="mt-24">
                    <h2 className="text-2xl font-bold tracking-tight text-center mb-8">You Might Also Like</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {recommendations.map(p => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDetailPage;