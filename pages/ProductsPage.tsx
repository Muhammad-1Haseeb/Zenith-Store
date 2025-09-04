



import React, { useMemo, useState, useEffect, useCallback } from 'react';
// @ts-ignore
import { useSearchParams } from 'react-router-dom';
import { useCategories, useProducts, useGeneralState } from '../contexts/AppContext';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/Skeletons';
import Button from '../components/Button';
import { Filter, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ITEMS_PER_PAGE = 9;

const Pagination: React.FC<{
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    return (
        <div className="flex justify-center items-center gap-2 mt-12">
            <Button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                variant="secondary"
                size="sm"
            >
                Previous
            </Button>
            <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
            </span>
            <Button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                variant="secondary"
                size="sm"
            >
                Next
            </Button>
        </div>
    );
};

const ProductsPage: React.FC = () => {
    const { categories } = useCategories();
    // Use central, cached state instead of local state and direct API calls.
    const { products: allProducts } = useProducts();
    const { loading: appLoading } = useGeneralState();

    const [searchParams, setSearchParams] = useSearchParams();
    
    // This state remains the same, it's derived from the URL.
    const selectedCategory = searchParams.get('category') || '';
    const selectedSize = searchParams.get('size') || '';
    const searchQuery = searchParams.get('search') || '';
    const sortOption = searchParams.get('sort') || 'newest';
    const currentPage = parseInt(searchParams.get('page') || '1', 10);
    
    const allSizes = useMemo(() => {
        return ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    }, []);

    const handleFilterChange = useCallback((key: 'category' | 'size' | 'sort' | 'page' | 'search', value: string | number) => {
        const newParams = new URLSearchParams(searchParams);
        if (value) {
            newParams.set(key, String(value));
        } else {
            newParams.delete(key);
        }
        // When any filter changes, reset to page 1
        if (key !== 'page') {
            newParams.set('page', '1');
        }
        setSearchParams(newParams);
    }, [searchParams, setSearchParams]);

    // Perform filtering and sorting on the client-side using data from AppContext.
    const filteredAndSortedProducts = useMemo(() => {
        let filteredProducts = [...allProducts];

        if (searchQuery) {
            filteredProducts = filteredProducts.filter(p => 
                p.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        if (selectedCategory) {
            filteredProducts = filteredProducts.filter(p => p.category === selectedCategory);
        }
        if (selectedSize) {
            filteredProducts = filteredProducts.filter(p => p.sizes.includes(selectedSize));
        }

        const sortFunctions: { [key: string]: (a: Product, b: Product) => number } = {
            'newest': (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
            'price-asc': (a, b) => a.price - b.price,
            'price-desc': (a, b) => b.price - a.price,
            'name-asc': (a, b) => a.name.localeCompare(b.name),
            'name-desc': (a, b) => b.name.localeCompare(a.name),
        };
        
        return filteredProducts.sort(sortFunctions[sortOption] || sortFunctions['newest']);

    }, [allProducts, selectedCategory, selectedSize, searchQuery, sortOption]);
    
    const totalPages = Math.ceil(filteredAndSortedProducts.length / ITEMS_PER_PAGE);

    const paginatedProducts = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredAndSortedProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredAndSortedProducts, currentPage]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [currentPage]);
    
    useEffect(() => {
        if (currentPage > totalPages && totalPages > 0) {
            handleFilterChange('page', 1);
        }
    }, [currentPage, totalPages, handleFilterChange]);


    const clearFilters = () => {
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('category');
        newParams.delete('size');
        newParams.set('page', '1');
        setSearchParams(newParams);
    };

    const MotionDiv = motion.div as any;

    return (
        <div className="container mx-auto px-4 md:px-6 py-8">
            <header className="mb-8">
                <h1 className="text-4xl font-extrabold tracking-tight">{searchQuery ? `Searching for "${searchQuery}"` : "All Products"}</h1>
                <p className="mt-2 text-lg text-gray-500">Discover the Zenith collection.</p>
            </header>

            <div className="flex flex-col md:flex-row gap-8">
                <aside className="w-full md:w-64 lg:w-72">
                    <div className="sticky top-24 space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold flex items-center gap-2"><Filter size={18} /> Filters</h3>
                            {(selectedCategory || selectedSize) && (
                                <button onClick={clearFilters} className="text-xs font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1">
                                    <X size={14}/> Clear
                                </button>
                            )}
                        </div>
                        
                        <div>
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                            <select id="category" value={selectedCategory} onChange={e => handleFilterChange('category', e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm rounded-md">
                                <option value="">All Categories</option>
                                {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="size" className="block text-sm font-medium text-gray-700">Size</label>
                            <select id="size" value={selectedSize} onChange={e => handleFilterChange('size', e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm rounded-md">
                                <option value="">All Sizes</option>
                                {allSizes.map(size => <option key={size} value={size}>{size}</option>)}
                            </select>
                        </div>
                    </div>
                </aside>

                <main className="flex-1">
                    <div className="flex justify-between items-center mb-6">
                        <p className="text-sm text-gray-500">{filteredAndSortedProducts.length} products found</p>
                         <div className="relative">
                            <select value={sortOption} onChange={e => handleFilterChange('sort', e.target.value)} className="appearance-none block w-full bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded-md leading-tight focus:outline-none focus:bg-white focus:border-gray-500 text-sm">
                                <option value="newest">Newest</option>
                                <option value="price-asc">Price: Low to High</option>
                                <option value="price-desc">Price: High to Low</option>
                                <option value="name-asc">Name: A to Z</option>
                                <option value="name-desc">Name: Z to A</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                <ChevronDown size={16}/>
                            </div>
                        </div>
                    </div>

                    {appLoading ? ( // Use app's initial loading state for skeletons
                         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => <ProductCardSkeleton key={i} />)}
                        </div>
                    ) : 
                        paginatedProducts.length > 0 ? (
                            <MotionDiv layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                <AnimatePresence>
                                {paginatedProducts.map(product => (
                                    <MotionDiv 
                                      key={product.id}
                                      layout
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.8 }}
                                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                                    >
                                        <ProductCard product={product} />
                                    </MotionDiv>
                                ))}
                                </AnimatePresence>
                            </MotionDiv>
                        ) : (
                            <div className="text-center py-16">
                                <h3 className="text-xl font-semibold">No Products Found</h3>
                                <p className="text-gray-500 mt-2">Try adjusting your filters or check back later.</p>
                            </div>
                        )
                    }
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(page) => handleFilterChange('page', page)} />
                </main>
            </div>
        </div>
    );
};

export default ProductsPage;