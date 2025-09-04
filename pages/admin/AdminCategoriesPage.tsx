import React, { useState, useMemo, useEffect } from 'react';
import { useCategories, useProducts, useGeneralState, useAppDispatch } from '../../contexts/AppContext';
import { Category, CategoryCreationData } from '../../types';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import { PlusCircle, Edit, Trash2, X } from 'lucide-react';
import { uploadImage, deleteImage } from '../../services/api';
import toast from 'react-hot-toast';
import Spinner from '../../components/Spinner';

const AdminCategoriesPage: React.FC = () => {
    const { categories } = useCategories();
    const { products } = useProducts();
    const { safeMode } = useGeneralState();
    const { deleteCategory } = useAppDispatch();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    const openModalForNew = () => {
        setEditingCategory(null);
        setIsModalOpen(true);
    };

    const openModalForEdit = (category: Category) => {
        setEditingCategory(category);
        setIsModalOpen(true);
    };
    
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCategory(null);
    };

    const handleDelete = async (category: Category) => {
        if (safeMode) {
            toast.error("Deleting categories is disabled in Safe Mode.");
            return;
        }
        const productsInCategory = products.filter(p => p.category === category.name).length;
        if(productsInCategory > 0) {
            toast.error(`Cannot delete "${category.name}" as ${productsInCategory} product(s) are using it.`);
            return;
        }
        if (window.confirm(`Are you sure you want to delete the category "${category.name}"? This will also delete its image.`)) {
            const promise = (async () => {
                if(category.image) {
                    await deleteImage(category.image);
                }
                await deleteCategory(category.id);
            })();
            
            toast.promise(promise, {
                loading: 'Deleting category...',
                success: 'Category deleted successfully',
                error: (err) => `Failed to delete category: ${err.message}`
            });
        }
    };
    
    const categoryProductCount = useMemo(() => {
        const counts = new Map<string, number>();
        products.forEach(p => {
            counts.set(p.category, (counts.get(p.category) || 0) + 1);
        });
        return counts;
    }, [products]);

    const filteredCategories = useMemo(() => {
        return categories.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [categories, searchTerm]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const totalPages = Math.ceil(filteredCategories.length / ITEMS_PER_PAGE);
    const paginatedCategories = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredCategories.slice(startIndex, endIndex);
    }, [filteredCategories, currentPage]);


    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Categories ({categories.length})</h1>
                <Button onClick={openModalForNew}><PlusCircle className="mr-2 h-4 w-4"/> Add Category</Button>
            </div>
            
            <div className="mb-4">
                <input 
                    type="text"
                    placeholder="Search categories..."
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
                                <th className="px-6 py-3 font-medium">Image</th>
                                <th className="px-6 py-3 font-medium">Name</th>
                                <th className="px-6 py-3 font-medium">Product Count</th>
                                <th className="px-6 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedCategories.map(category => (
                                <tr key={category.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <img src={category.image || 'https://placehold.co/100x100/e5e7eb/7f7f7f?text=No+Img'} alt={category.name} className="w-12 h-12 object-cover rounded-md" />
                                    </td>
                                    <td className="px-6 py-4 font-medium">{category.name}</td>
                                    <td className="px-6 py-4">{categoryProductCount.get(category.name) || 0}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button onClick={() => openModalForEdit(category)} className="p-2 text-gray-500 hover:text-blue-600"><Edit size={16} /></button>
                                            <button onClick={() => handleDelete(category)} className="p-2 text-gray-500 hover:text-red-600"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredCategories.length === 0 && <p className="text-center text-gray-500 py-8">No categories found.</p>}
                </div>

                {totalPages > 1 && (
                    <div className="flex items-center justify-between p-4 border-t mt-auto">
                        <span className="text-sm text-gray-600">
                           Showing <span className='font-medium'>{((currentPage -1) * ITEMS_PER_PAGE) + 1}</span> to <span className='font-medium'>{Math.min(currentPage * ITEMS_PER_PAGE, filteredCategories.length)}</span> of <span className='font-medium'>{filteredCategories.length}</span> results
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

            {isModalOpen && <CategoryFormModal category={editingCategory} onClose={closeModal} />}
        </div>
    );
};


const CategoryFormModal: React.FC<{ category: Category | null, onClose: () => void }> = ({ category, onClose }) => {
    const [formData, setFormData] = useState<CategoryCreationData>({
        name: category?.name || '',
        image: category?.image || '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const { safeMode } = useGeneralState();
    const { createCategory, updateCategory } = useAppDispatch();

    const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        
        setIsLoading(true);
        try {
            // If an old image exists, delete it first
            if (formData.image) {
                await deleteImage(formData.image);
            }
            const newImageUrl = await toast.promise(uploadImage(file), {
                loading: `Uploading image...`,
                success: 'Image uploaded!',
                error: 'Image failed to upload.',
            });
            setFormData(prev => ({ ...prev, image: newImageUrl }));
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
        e.target.value = ''; // Reset file input
    };
    
     const removeImage = async () => {
        if (!formData.image) return;
        const urlToRemove = formData.image;
        setFormData(prev => ({ ...prev, image: '' })); // Optimistically update UI
        await deleteImage(urlToRemove);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (safeMode) {
            toast.error("Saving is disabled in Safe Mode.");
            return;
        }
        if (!formData.image) {
            toast.error("Please upload an image for the category.");
            return;
        }
        setIsLoading(true);
        try {
            if (category) {
                await updateCategory(category.id, formData);
                toast.success('Category updated successfully');
            } else {
                await createCategory(formData);
                toast.success('Category created successfully');
            }
            onClose();
        } catch (error) {
            toast.error(`Failed to save category: ${(error as Error).message}`, { duration: 6000 });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={category ? 'Edit Category' : 'Add New Category'}>
             {isLoading && <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-20"><Spinner/></div>}
            <form onSubmit={handleSubmit} className="space-y-4">
                <input 
                    name="name" 
                    value={formData.name} 
                    onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))} 
                    placeholder="Category Name" 
                    className="w-full p-2 border rounded" 
                    required 
                />

                <div>
                    <label className="text-sm font-medium">Image</label>
                    <div className="mt-2 flex items-center gap-4">
                        <img 
                            src={formData.image || 'https://placehold.co/200x200/e5e7eb/7f7f7f?text=Upload+Image'} 
                            alt="Category preview" 
                            className="w-24 h-24 object-cover rounded-md border"
                        />
                        <div className="flex-1">
                             <label htmlFor="imageUpload" className="w-full inline-block p-2 text-center border-2 border-dashed rounded-md cursor-pointer hover:bg-gray-50 text-sm text-gray-600">
                                Click to Upload
                            </label>
                            <input id="imageUpload" type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
                            {formData.image && <Button size="sm" variant="danger" type="button" onClick={removeImage} className="mt-2 text-xs">Remove Image</Button>}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" disabled={isLoading || safeMode}>
                        {safeMode ? "Saving Disabled" : "Save Category"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default AdminCategoriesPage;