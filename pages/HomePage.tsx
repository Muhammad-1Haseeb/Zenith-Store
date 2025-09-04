import React, { useMemo, useRef } from 'react';
// @ts-ignore
import { Link, useNavigate } from 'react-router-dom';
import { useProducts, useCategories, useGeneralState, useOrdersState } from '../contexts/AppContext';
import { Product, OrderItem } from '../types';
import Button from '../components/Button';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton, Skeleton } from '../components/Skeletons';
import { ArrowDown } from 'lucide-react';
import { motion } from 'framer-motion';

const HomePage: React.FC = () => {
    const { products } = useProducts();
    const { categories } = useCategories();
    const { orders } = useOrdersState();
    const { loading } = useGeneralState();
    const navigate = useNavigate();

    const featuredProducts = useMemo(() => {
        if (!products.length) return [];
        if (!orders.length) return products.slice(0, 8);

        const salesCount = new Map<string, number>();
        orders.forEach(order => {
            if (Array.isArray(order.items)) {
                order.items.forEach(item => {
                    salesCount.set(item.productId, (salesCount.get(item.productId) || 0) + item.quantity);
                });
            }
        });
        
        const sortedProductIds = Array.from(salesCount.entries())
            .sort((a, b) => b[1] - a[1])
            .map(entry => entry[0]);
            
        const topProducts = sortedProductIds
            .map(id => products.find(p => p.id === id))
            .filter((p): p is Product => p !== undefined);
        
        if (topProducts.length >= 8) return topProducts.slice(0, 8);

        const existingIds = new Set(topProducts.map(p => p.id));
        const latestProducts = products
            .filter(p => !existingIds.has(p.id))
            .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 8 - topProducts.length);
        return [...topProducts, ...latestProducts];
    }, [products, orders]);
    
    const scrollToCategories = () => {
        document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
    };

    const FADE_UP_ANIMATION_VARIANTS = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
    };

    const HERO_CONTAINER_VARIANTS = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15,
                delayChildren: 0.2,
            },
        },
    };

    const MotionDiv = motion.div as any;
    const MotionH1 = motion.h1 as any;
    const MotionP = motion.p as any;
    const MotionH2 = motion.h2 as any;

    return (
        <div className="space-y-16 md:space-y-24 pb-16">
            {/* Hero Section */}
            <section className="relative w-full overflow-hidden bg-gray-50/50">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(90vh-4rem)] py-16 lg:py-0">
                        {/* Left side: Text */}
                        <MotionDiv 
                            className="flex flex-col justify-center text-center lg:text-left"
                            variants={HERO_CONTAINER_VARIANTS}
                            initial="hidden"
                            animate="visible"
                        >
                            <MotionH1 
                                variants={FADE_UP_ANIMATION_VARIANTS} 
                                className="text-4xl font-extrabold tracking-tighter text-gray-900 sm:text-5xl md:text-6xl"
                            >
                                Elegance in Every Thread
                            </MotionH1>
                            <MotionP 
                                variants={FADE_UP_ANIMATION_VARIANTS}
                                className="mt-4 max-w-xl mx-auto lg:mx-0 text-lg text-gray-600 md:text-xl"
                            >
                                Discover curated collections where timeless style meets modern craftsmanship.
                            </MotionP>
                            <MotionDiv 
                                variants={FADE_UP_ANIMATION_VARIANTS} 
                                className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
                            >
                                <Button onClick={() => navigate('/products')} variant="primary" size="lg">
                                    Shop Now
                                </Button>
                                <Button onClick={scrollToCategories} variant="secondary" size="lg">
                                    Explore Categories <ArrowDown className="ml-2 h-5 w-5" />
                                </Button>
                            </MotionDiv>
                        </MotionDiv>
                        
                        {/* Right side: Image Card */}
                        <MotionDiv 
                            className="flex justify-center items-center"
                            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                        >
                            <MotionDiv
                                whileHover={{ y: -12, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}
                                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                                className="p-2 bg-white rounded-2xl shadow-xl max-w-sm w-full"
                            >
                                <img 
                                    src="https://cdn.pixabay.com/photo/2024/01/29/07/30/women-8539032_1280.jpg" 
                                    alt="Stylish model wearing Zenith apparel" 
                                    className="w-full h-full object-cover rounded-xl" 
                                    style={{aspectRatio: '4/5'}} 
                                />
                            </MotionDiv>
                        </MotionDiv>
                    </div>
                </div>
            </section>

            {/* Categories Showcase */}
            <section id="categories" className="container mx-auto px-4 md:px-6">
                <MotionH2 
                     initial={{ opacity: 0, y: 20 }}
                     whileInView={{ opacity: 1, y: 0 }}
                     viewport={{ once: true, amount: 0.5 }}
                     transition={{ duration: 0.5 }}
                    className="text-3xl font-bold tracking-tight text-center mb-8"
                >
                    Shop by Category
                </MotionH2>
                {loading ? (
                     <div className="flex overflow-x-auto space-x-6 pb-4 -mx-4 px-4 hide-scrollbar">
                        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="w-64 h-80 rounded-xl flex-shrink-0" />)}
                    </div>
                ) : (
                    <MotionDiv 
                        variants={HERO_CONTAINER_VARIANTS}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="flex overflow-x-auto space-x-6 pb-4 -mx-4 px-4 hide-scrollbar"
                    >
                        {categories.map((cat) => (
                            <MotionDiv key={cat.id} variants={FADE_UP_ANIMATION_VARIANTS} className="flex-shrink-0 w-64 h-80 last:mr-4">
                                <Link to={`/products?category=${cat.name}`} className="block w-full h-full rounded-xl overflow-hidden group">
                                    <MotionDiv 
                                        whileHover={{ scale: 1.05 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                        className="relative w-full h-full"
                                    >
                                        <img src={cat.image || 'https://placehold.co/800x600/cccccc/ffffff?text=Image+Not+Found'} alt={cat.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out"/>
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                                            <h3 className="p-6 text-2xl font-bold text-white">{cat.name}</h3>
                                        </div>
                                    </MotionDiv>
                                </Link>
                            </MotionDiv>
                        ))}
                         {categories.length === 0 && <p className="text-center text-gray-500 col-span-full w-full">No categories available yet.</p>}
                    </MotionDiv>
                )}
            </section>

            {/* Featured Products */}
            <section className="container mx-auto px-4 md:px-6">
                 <MotionH2 
                     initial={{ opacity: 0, y: 20 }}
                     whileInView={{ opacity: 1, y: 0 }}
                     viewport={{ once: true, amount: 0.5 }}
                     transition={{ duration: 0.5 }}
                    className="text-3xl font-bold tracking-tight text-center mb-8"
                >
                    Best Sellers
                </MotionH2>
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
                    </div>
                ) : (
                    <MotionDiv 
                        variants={HERO_CONTAINER_VARIANTS}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                    >
                       {featuredProducts.length > 0 ? featuredProducts.map(product => (
                           <MotionDiv key={product.id} variants={FADE_UP_ANIMATION_VARIANTS}>
                                <ProductCard product={product} />
                           </MotionDiv>
                        )) : <p className="text-center text-gray-500 col-span-full">No featured products yet. Add some from the admin panel!</p>}
                    </MotionDiv>
                )}
            </section>
        </div>
    );
};

export default HomePage;