

import { supabase } from './supabaseClient';
import { 
    Product, 
    Category, 
    Order,
    OutOfReachAttempt,
    ProductCreationData,
    CategoryCreationData,
    OrderCreationData,
    ProductUpdate,
    CategoryUpdate,
    OrderUpdate
} from '../types';


// --- Granular Data Fetching from Supabase ---
export const fetchAllData = async (table: 'products' | 'categories' | 'orders'): Promise<Product[] | Category[] | Order[]> => {
    const { data, error } = await supabase
        .from(table)
        .select('*');
        
    if (error) {
        // Allow the caller to handle all errors, including '42P01' (table not found)
        console.error(`Failed to fetch ${table} from Supabase`, error);
        throw error;
    }
    return data as any;
};

export const fetchOutOfReachAttempts = async (): Promise<OutOfReachAttempt[]> => {
    const { data, error } = await supabase
        .from('out_of_reach_attempts')
        .select('*');
    if (error) {
        console.error(`Failed to fetch out_of_reach_attempts from Supabase`, error);
        throw error;
    }
    return data as any;
};

// --- Storage Helpers ---
export const uploadImage = async (file: File): Promise<string> => {
    const filePath = `public/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
    const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file);

    if (uploadError) {
        console.error("Supabase upload error:", uploadError);
        throw new Error(`Failed to upload image: ${uploadError.message}`);
    }

    const { data } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

    if (!data.publicUrl) {
        throw new Error("Could not get public URL for the uploaded image.");
    }
    
    return data.publicUrl;
};

export const deleteImage = async (publicUrl: string): Promise<void> => {
    if (!publicUrl || !publicUrl.includes('/storage/v1/object/public/images/')) {
        return; // Don't try to delete non-supabase or invalid URLs
    }

    try {
        const urlObject = new URL(publicUrl);
        const path = decodeURIComponent(urlObject.pathname);
        // Robustly find the file path after the '/images/' segment
        const pathParts = path.split('/images/');
        if (pathParts.length < 2) {
             console.warn(`Could not determine file path for deletion from URL: ${publicUrl}`);
             return;
        }
        const filePath = pathParts[1];

        const { error } = await supabase.storage.from('images').remove([filePath]);
        if (error) {
            console.warn(`Could not delete image from storage: ${error.message}`);
        }
    } catch (e) {
        console.error("Error parsing URL for image deletion:", e);
    }
};


// --- Product CRUD ---
export const createProduct = async (productData: ProductCreationData): Promise<Product> => {
    const productToInsert = {
        ...productData,
        id: `prod_${crypto.randomUUID()}`,
    };

    const { data: newProduct, error } = await supabase
        .from('products')
        .insert(productToInsert)
        .select()
        .single();
    if (error) throw error;
    if (!newProduct) throw new Error("Database returned no data after creation. Check table permissions (RLS).");
    return newProduct;
};

export const updateProduct = async (id: string, productData: ProductUpdate): Promise<Product> => {
    const { data: updatedProduct, error } = await supabase
        .from('products')
        .update(productData)
        .eq('id', id)
        .select()
        .single();
    if (error) throw error;
    if (!updatedProduct) throw new Error("Database returned no data after update. Check permissions or if the record exists.");
    return updatedProduct;
};

export const deleteProduct = async (id: string): Promise<void> => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
};


// --- Category CRUD ---
export const createCategory = async (categoryData: CategoryCreationData): Promise<Category> => {
    const categoryToInsert = {
        ...categoryData,
        id: `cat_${crypto.randomUUID()}`,
    };
    const { data: newCategory, error } = await supabase
        .from('categories')
        .insert(categoryToInsert)
        .select()
        .single();
    if (error) throw error;
    if (!newCategory) throw new Error("Database returned no data after creation. Check table permissions (RLS).");
    return newCategory;
};

export const updateCategory = async (id: string, categoryData: CategoryUpdate): Promise<Category> => {
    const { data: updatedCategory, error } = await supabase
        .from('categories')
        .update(categoryData)
        .eq('id', id)
        .select()
        .single();
    if (error) throw error;
    if (!updatedCategory) throw new Error("Database returned no data after update. Check permissions or if the record exists.");
    return updatedCategory;
};

export const deleteCategory = async (id: string): Promise<void> => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
};


// --- Order CRUD ---
export const createOrder = async (orderData: OrderCreationData): Promise<Order> => {
    const orderToInsert = {
        id: `ZN-${Date.now().toString().slice(-6)}`,
        customerName: orderData.customerName,
        customerEmail: orderData.customerEmail,
        customerAddress: orderData.customerAddress,
        customerPhone: orderData.customerPhone,
        items: orderData.items,
        totalAmount: orderData.totalAmount,
        paymentMethod: orderData.paymentMethod,
        status: 'Pending' as const,
    };

    const { data: newOrder, error } = await supabase
        .from('orders')
        .insert(orderToInsert)
        .select()
        .single();
    if (error) throw error;
    if (!newOrder) throw new Error("Database returned no data after creation. Check table permissions (RLS).");
    return newOrder;
};

export const updateOrder = async (id: string, orderData: OrderUpdate): Promise<Order> => {
    const { data: updatedOrder, error } = await supabase
        .from('orders')
        .update(orderData)
        .eq('id', id)
        .select()
        .single();
    if (error) throw error;
    if (!updatedOrder) throw new Error("Database returned no data after update. Check permissions or if the record exists.");
    return updatedOrder;
};