import * as api from './api';
import { Product, Category } from '../types';
import toast from 'react-hot-toast';

const CATEGORIES: Omit<Category, 'id' | 'createdAt'>[] = [
    { name: 'Women', image: 'https://placehold.co/800x600/f472b6/ffffff?text=Women' },
    { name: 'Men', image: 'https://placehold.co/800x600/3b82f6/ffffff?text=Men' },
    { name: 'Kids', image: 'https://placehold.co/800x600/f59e0b/ffffff?text=Kids' },
    { name: 'Accessories', image: 'https://placehold.co/800x600/14b8a6/ffffff?text=Accessories' }
];

const PRODUCTS: Omit<Product, 'id' | 'createdAt'>[] = [
    {
        name: 'Classic Crewneck T-Shirt',
        description: 'An ultra-soft premium cotton tee. The perfect fit for layering or wearing solo. A timeless staple for everyday style.',
        price: 25.00,
        category: 'Men',
        sizes: ['S', 'M', 'L', 'XL'],
        images: ['https://placehold.co/800x800/111827/ffffff?text=T-Shirt']
    },
    {
        name: 'High-Waist Slim Fit Jeans',
        description: 'Flawless, curve-hugging fit with a touch of stretch for all-day comfort. A versatile foundation for any outfit.',
        price: 75.00,
        category: 'Women',
        sizes: ['XS', 'S', 'M', 'L'],
        images: ['https://placehold.co/800x800/3b82f6/ffffff?text=Jeans']
    },
    {
        name: 'Genuine Leather Belt',
        description: 'The perfect finishing touch. This genuine leather belt with a classic metal buckle adds sophistication to any look.',
        price: 40.00,
        category: 'Accessories',
        sizes: ['S', 'M', 'L'],
        images: ['https://placehold.co/800x800/a16207/ffffff?text=Belt']
    },
    {
        name: 'Playful Graphic Hoodie',
        description: 'Keep your little one cozy in this ultra-soft fleece hoodie. Features a fun, vibrant print and a warm pouch pocket.',
        price: 35.00,
        category: 'Kids',
        sizes: ['XS', 'S', 'M'],
        images: ['https://placehold.co/800x800/be123c/ffffff?text=Hoodie']
    },
    {
        name: 'Urban Explorer Backpack',
        description: 'Style meets function. Features a padded laptop sleeve, multiple compartments, and water-resistant fabric for any adventure.',
        price: 90.00,
        category: 'Accessories',
        sizes: [],
        images: ['https://placehold.co/800x800/4b5563/ffffff?text=Backpack']
    },
    {
        name: 'Elegant Silk Blouse',
        description: 'Pure luxury. This fluid silk blouse offers a sophisticated look that transitions effortlessly from the office to a night out.',
        price: 120.00,
        category: 'Women',
        sizes: ['S', 'M', 'L'],
        images: ['https://placehold.co/800x800/fafaf9/111827?text=Blouse']
    },
];

export const seedDatabase = async () => {
    const promise = new Promise<void>(async (resolve, reject) => {
        try {
            console.log("Seeding database...");
            
            toast('Seeding categories...');
            for (const category of CATEGORIES) {
                try {
                    await api.createCategory(category);
                } catch(e) {
                    console.warn(`Could not create category ${category.name}, it might already exist.`);
                }
            }

            toast('Seeding products...');
             for (const product of PRODUCTS) {
                try {
                    await api.createProduct(product);
                } catch(e) {
                     console.warn(`Could not create product ${product.name}, it might already exist.`);
                }
            }
            
            console.log("Seeding complete!");
            resolve();
        } catch (error) {
            console.error("Database seeding failed:", error);
            reject(error);
        }
    });

    toast.promise(promise, {
        loading: 'Seeding database with initial data...',
        success: 'Database seeded successfully! The new data will appear shortly.',
        error: 'Database seeding failed. Check the console for details.'
    });
};