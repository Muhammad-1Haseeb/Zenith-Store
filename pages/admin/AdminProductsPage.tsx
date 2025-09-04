import React, { useState, useMemo, useEffect } from 'react';
// @ts-ignore
import { Link } from 'react-router-dom';
import { useProducts, useCategories, useGeneralState, useAppDispatch } from '../../contexts/AppContext';
import { Product, Category, ProductCreationData } from '../../types';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import { PlusCircle, Edit, Trash2, Sparkles, Image as ImageIcon, X } from 'lucide-react';
import { generateDescription, generateImages, isGeminiAvailable } from '../../services/geminiService';
import { uploadImage, deleteImage } from '../../services/api';
import toast from 'react-hot-toast';
import Spinner from '../../components/Spinner';
import Tooltip from '../../components/Tooltip';
import { STANDARD_SIZES } from '../../constants';
import { formatCurrency } from '../../utils/helpers';

const AdminProductsPage: React.FC = () => {
    const { products } = useProducts();
    const { safeMode } = useGeneralState();
    const { deleteProduct } = useAppDispatch();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    const openModalForNew = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const openModalForEdit = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };
    
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleDelete = async (productId: string) => {
        if (safeMode) {
            toast.error("Deleting products is disabled in Safe Mode.");
            return;
        }
        if (window.confirm('Are you sure you want to delete this product?')) {
            const promise = (async () => {
                const productToDelete = products.find(p => p.id === productId);
                if (productToDelete?.images?.length) {
                    await Promise.all(productToDelete.images.map(url => deleteImage(url)));
                }
                await deleteProduct(productId);
            })();

            toast.promise(promise, {
                loading: 'Deleting product and images...',
                success: 'Product deleted successfully',
                error: (err) => `Failed to delete product: ${err.message}`
            });
        }
    };
    
    const filteredProducts = useMemo(() => {
        return products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [products, searchTerm]);
    
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    const paginatedProducts = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredProducts.slice(startIndex, endIndex);
    }, [filteredProducts, currentPage]);


    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Products ({products.length})</h1>
                <Button onClick={openModalForNew}><PlusCircle className="mr-2 h-4 w-4"/> Add Product</Button>
            </div>
            
            <div className="mb-4">
                <input 
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-sm px-4 py-2 border rounded-md"
                />
            </div>

            <div className="flex-grow flex flex-col overflow-hidden border bg-white rounded-lg shadow-sm">
                <div className="overflow-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3 font-medium">Name</th>
                                <th className="px-6 py-3 font-medium">Category</th>
                                <th className="px-6 py-3 font-medium">Price</th>
                                <th className="px-6 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedProducts.map(product => (
                                <tr key={product.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium">{product.name}</td>
                                    <td className="px-6 py-4">{product.category}</td>
                                    <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button onClick={() => openModalForEdit(product)} className="p-2 text-gray-500 hover:text-blue-600"><Edit size={16} /></button>
                                            <button onClick={() => handleDelete(product.id)} className="p-2 text-gray-500 hover:text-red-600"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredProducts.length === 0 && <p className="text-center text-gray-500 py-8">No products found.</p>}
                </div>
                 {totalPages > 1 && (
                    <div className="flex items-center justify-between p-4 border-t mt-auto">
                        <span className="text-sm text-gray-600">
                           Showing <span className='font-medium'>{((currentPage -1) * ITEMS_PER_PAGE) + 1}</span> to <span className='font-medium'>{Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}</span> of <span className='font-medium'>{filteredProducts.length}</span> results
                        </span>
                        <div className="flex gap-2">
                            <Button size="sm" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                                Previous
                            </Button>
                            <Button size="sm" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {isModalOpen && <ProductFormModal product={editingProduct} onClose={closeModal} />}
        </div>
    );
};

const AIFeatureButtons: React.FC<{
    onGenerateDescription: () => void;
    onGenerateImages: () => void;
    isAiDisabled: boolean;
    aiTooltip: string;
}> = ({ onGenerateDescription, onGenerateImages, isAiDisabled, aiTooltip }) => (
    <div className="flex items-center gap-2">
        <Tooltip text={aiTooltip}>
            <span>
                <Button type="button" size="sm" variant="ghost" onClick={onGenerateDescription} disabled={isAiDisabled}>
                    <Sparkles size={16} className="mr-1"/> Gen. Desc
                </Button>
            </span>
        </Tooltip>
        <Tooltip text={aiTooltip}>
             <span>
                <Button type="button" size="sm" variant="ghost" onClick={onGenerateImages} disabled={isAiDisabled}>
                    <ImageIcon size={16} className="mr-1"/> Gen. Images
                </Button>
            </span>
        </Tooltip>
    </div>
);

const ProductFormModal: React.FC<{ product: Product | null, onClose: () => void }> = ({ product, onClose }) => {
    const { categories } = useCategories();
    const { safeMode, geminiEnabled, geminiMode } = useGeneralState();
    const { createProduct, updateProduct } = useAppDispatch();
    const [formData, setFormData] = useState<ProductCreationData>({
        name: product?.name || '',
        description: product?.description || '',
        price: product?.price || 0,
        category: product?.category || '',
        sizes: product?.sizes || [],
        images: product?.images || [],
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const geminiAvailable = isGeminiAvailable();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'price' ? parseFloat(value) || 0 : value }));
    };

    const handleSizeChange = (size: string) => {
        setFormData(prev => {
            const newSizes = prev.sizes.includes(size)
                ? prev.sizes.filter(s => s !== size)
                : [...prev.sizes, size];
            return { ...prev, sizes: newSizes };
        });
    };

    const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;
        
        const uploadPromises = Array.from(files).map(file => uploadImage(file));
        
        setIsAiLoading(true); // Re-using AI loader for image uploads
        try {
            const newImageUrls = await toast.promise(Promise.all(uploadPromises), {
                loading: `Uploading ${files.length} image(s)...`,
                success: 'Images uploaded!',
                error: 'An image failed to upload.',
            });
            setFormData(prev => ({ ...prev, images: [...prev.images, ...newImageUrls] }));
        } catch (error) {
            console.error(error);
        } finally {
            setIsAiLoading(false);
        }
        e.target.value = '';
    };

    const removeImage = async (indexToRemove: number) => {
        const urlToRemove = formData.images[indexToRemove];
        // Optimistically update UI
        setFormData(prev => ({ ...prev, images: prev.images.filter((_, index) => index !== indexToRemove) }));
        await deleteImage(urlToRemove); // Delete from storage in the background
    };

    const handleGenerateDescription = async () => {
        if (!formData.name) {
            toast.error("Please enter a product name first.");
            return;
        }
        setIsAiLoading(true);
        try {
            const desc = await generateDescription(formData.name, formData.category);
            setFormData(prev => ({ ...prev, description: desc }));
            toast.success("Description generated!");
        } catch (error) {
            toast.error(`AI failed: ${(error as Error).message}`);
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleGenerateImages = async () => {
        if (!formData.name) {
            toast.error("Please enter a product name first.");
            return;
        }
        setIsAiLoading(true);
        try {
            // This is a destructive action, so alert the user.
            if (formData.images.length > 0 && !window.confirm("This will replace all current images. Are you sure?")) {
                setIsAiLoading(false);
                return;
            }
            
            // Delete old images before generating new ones.
            await Promise.all(formData.images.map(url => deleteImage(url)));
            setFormData(prev => ({...prev, images: []}));

            const imageUrls = await generateImages(formData.name, formData.category);
            setFormData(prev => ({ ...prev, images: imageUrls }));
            toast.success("4 AI images generated and uploaded, replacing existing ones.");
        } catch (error) {
            toast.error(`AI failed: ${(error as Error).message}`);
        } finally {
            setIsAiLoading(false);
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (safeMode || (geminiMode === 'Preview Only' && (product?.id || !product)) ) {
            toast.error("Saving is disabled in Safe Mode or Preview Only mode.");
            return;
        }
        if (categories.length > 0 && !formData.category){
            toast.error("Please select a category.");
            return;
        }
        setIsLoading(true);
        try {
            if (product) {
                await updateProduct(product.id, formData);
                toast.success('Product updated successfully');
            } else {
                await createProduct(formData);
                toast.success('Product created successfully');
            }
            onClose();
        } catch (error) {
            toast.error(`Failed to save product: ${(error as Error).message}`, { duration: 6000 });
            console.error("Product save failed:", error);
        } finally {
            setIsLoading(false);
        }
    };
    
    const isAiDisabled = !geminiAvailable || !geminiEnabled || isAiLoading;
    const aiTooltip = !geminiAvailable ? "Gemini API key is not configured." : !geminiEnabled ? "Gemini is disabled in settings." : "";

    return (
        <Modal isOpen={true} onClose={onClose} title={product ? 'Edit Product' : 'Add New Product'} size="xl">
            {(isAiLoading || isLoading) && <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-20"><Spinner/></div>}
            <form onSubmit={handleSubmit} className="space-y-4">
                <input name="name" value={formData.name} onChange={handleChange} placeholder="Product Name" className="w-full p-2 border rounded" required />
                <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Product Description" className="w-full p-2 border rounded" rows={3} />
                <div className="grid grid-cols-2 gap-4">
                    <input name="price" type="number" step="0.01" value={formData.price} onChange={handleChange} placeholder="Price" className="w-full p-2 border rounded" required />
                    {categories.length > 0 ? (
                        <select name="category" value={formData.category} onChange={handleChange} className="w-full p-2 border rounded" required>
                             <option value="" disabled>Select a category</option>
                            {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                        </select>
                    ) : (
                        <div className="flex items-center justify-center p-2 border rounded bg-gray-50 text-sm text-gray-600">
                            No categories found. <Link to="/admin/categories" className="ml-1 text-blue-600 hover:underline font-semibold">Create one</Link>.
                        </div>
                    )}
                </div>
                
                <div>
                    <label className="text-sm font-medium">Available Sizes</label>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2 p-2 border rounded">
                        {STANDARD_SIZES.map(size => (
                            <label key={size} className="flex items-center gap-2 text-sm">
                                <input 
                                    type="checkbox" 
                                    checked={formData.sizes.includes(size)}
                                    onChange={() => handleSizeChange(size)}
                                    className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                                />
                                {size}
                            </label>
                        ))}
                    </div>
                </div>
                
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium">Images</label>
                        <AIFeatureButtons
                            onGenerateDescription={handleGenerateDescription}
                            onGenerateImages={handleGenerateImages}
                            isAiDisabled={isAiDisabled}
                            aiTooltip={aiTooltip}
                        />
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-2">
                        {formData.images.map((img, index) => (
                            <div key={index} className="relative group">
                                <img src={img} alt={`Product image ${index + 1}`} className="w-full h-24 object-cover rounded-md border" />
                                <button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                    <label htmlFor="imageUpload" className="w-full inline-block p-2 text-center border-2 border-dashed rounded-md cursor-pointer hover:bg-gray-50 text-sm text-gray-600">
                        Click to upload images from device
                    </label>
                    <input id="imageUpload" type="file" multiple accept="image/*" onChange={handleImageFileChange} className="hidden" />
                </div>
                
                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" disabled={isLoading || safeMode || (geminiMode === 'Preview Only') || (categories.length > 0 && !formData.category)}>
                        {safeMode || geminiMode === 'Preview Only' ? "Saving Disabled" : "Save Product"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

export default AdminProductsPage;