import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  AlertTriangle, 
  Upload, 
  X, 
  Check, 
  Eye,
  Loader2,
  PackageCheck
} from 'lucide-react';
import { 
  useGetProductsQuery, 
  useGetCategoriesQuery, 
  useCreateProductMutation, 
  useUpdateProductMutation, 
  useDeleteProductMutation 
} from '../../api/apiSlice';
import AdminSidebar from '../../components/admin/AdminSidebar';
import Loader from '../../components/common/Loader';
import axiosClient from '../../utils/axios';

const Products = () => {
  const [currentPage, setCurrentPage] = useState(1);
  
  // Queries & Mutations
  const { data: productsResponse, isLoading: productsLoading, refetch } = useGetProductsQuery({
    page: currentPage,
    limit: 10
  });
  const products = productsResponse?.data || [];
  const totalPages = productsResponse?.totalPages || 1;

  const { data: categoriesResponse } = useGetCategoriesQuery();
  const categories = categoriesResponse?.data || [];

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();

  // Modals state
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null for create mode

  // Form Fields State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [stock, setStock] = useState('');
  const [images, setImages] = useState([]); // [{ url, public_id }]
  const [isPublished, setIsPublished] = useState(true);
  const [isOnSale, setIsOnSale] = useState(false);
  const [salePrice, setSalePrice] = useState('');

  // File Upload State
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setBrand('');
    setCategory(categories[0]?._id || '');
    setDescription('');
    setPrice('');
    setMrp('');
    setStock('');
    setImages([]);
    setIsPublished(true);
    setIsOnSale(false);
    setSalePrice('');
    setUploadError('');
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setName(product.name || '');
    setBrand(product.brand || '');
    setCategory(product.category?._id || product.category || '');
    setDescription(product.description || '');
    setPrice(product.price || '');
    setMrp(product.mrp || '');
    setStock(product.stock || '');
    setImages(product.images || []);
    setIsPublished(product.isPublished !== undefined ? product.isPublished : true);
    setIsOnSale(product.isOnSale || false);
    setSalePrice(product.salePrice || '');
    setUploadError('');
    setShowModal(true);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    if (images.length + files.length > 5) {
      setUploadError('You can upload a maximum of 5 images per product.');
      return;
    }

    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });

    try {
      setUploading(true);
      setUploadError('');
      
      const response = await axiosClient.post('/products/upload-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.success && response.data) {
        setImages((prev) => [...prev, ...response.data]);
      }
    } catch (err) {
      setUploadError(err.message || 'Failed to upload images. Check configuration.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !brand || !category || !description || !price || !mrp || images.length === 0) {
      alert('Please fill out all required fields and upload at least one image.');
      return;
    }

    if (Number(price) > Number(mrp)) {
      alert('Selling Price cannot exceed Maximum Retail Price (MRP).');
      return;
    }

    if (isOnSale) {
      if (!salePrice || Number(salePrice) <= 0) {
        alert('Please specify a valid Sale Price when Live Flash Sale is enabled.');
        return;
      }
      if (Number(salePrice) >= Number(price)) {
        alert('Sale Price must be strictly less than standard Selling Price.');
        return;
      }
    }

    const productPayload = {
      name,
      brand,
      category,
      description,
      price: Number(price),
      mrp: Number(mrp),
      stock: Number(stock) || 0,
      images,
      isPublished,
      isOnSale,
      salePrice: isOnSale ? Number(salePrice) : 0
    };

    try {
      if (editingProduct) {
        // Edit Mode
        await updateProduct({ 
          id: editingProduct._id, 
          productData: productPayload 
        }).unwrap();
        alert('Product updated successfully!');
      } else {
        // Create Mode
        await createProduct(productPayload).unwrap();
        alert('Product created successfully!');
      }
      setShowModal(false);
      refetch();
    } catch (err) {
      console.error(err);
      alert(err.data?.message || err.message || 'Failed to save product details.');
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      try {
        await deleteProduct(productId).unwrap();
        alert('Product deleted successfully.');
        refetch();
      } catch (err) {
        alert(err.data?.message || err.message || 'Failed to delete product.');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-3">
          <AdminSidebar />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Inventory Management</h1>
              <p className="text-xs text-dark-500 mt-1">Add, update, publish and synchronize store products</p>
            </div>
            <button
              onClick={openCreateModal}
              className="btn-primary py-2.5 px-5 text-xs font-bold flex items-center gap-1.5 shadow-md uppercase tracking-wider"
            >
              <Plus size={16} /> Create Product
            </button>
          </div>

          {/* Table display */}
          {productsLoading ? (
            <Loader />
          ) : products.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed rounded-3xl">
              <PackageCheck className="mx-auto text-dark-400 mb-2" size={32} />
              <h3 className="text-base font-bold text-dark-900">No products found</h3>
              <p className="text-xs text-dark-500 mt-1 mb-4">Click create product above to start populating your catalog.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-dark-150 bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-dark-50 text-dark-500 font-extrabold uppercase border-b border-dark-150">
                      <th className="p-4">Item Details</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Selling Price</th>
                      <th className="p-4">MRP</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-100 font-semibold text-dark-700">
                    {products.map((p) => (
                      <tr key={p._id} className="hover:bg-dark-50/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.images?.[0]?.url || 'https://via.placeholder.com/40'}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-contain bg-dark-50 border border-dark-100 p-0.5 shrink-0"
                            />
                            <div className="space-y-0.5">
                              <span className="block font-bold text-dark-900 truncate max-w-[180px]" title={p.name}>
                                {p.name}
                              </span>
                              <span className="block text-[10px] text-dark-400">By {p.brand}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-dark-950 font-bold">
                          {p.category?.name || 'Curated'}
                        </td>
                        <td className="p-4 font-black text-dark-900">
                          ₹{p.price.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4 text-dark-400 line-through">
                          ₹{p.mrp.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4">
                          {p.stock <= 0 ? (
                            <span className="text-[9px] bg-red-50 text-red-600 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                              Sold Out
                            </span>
                          ) : p.stock < 5 ? (
                            <span className="text-[9px] bg-amber-50 text-amber-600 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                              Only {p.stock} left
                            </span>
                          ) : (
                            <span className="text-dark-900 font-bold">{p.stock} units</span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEditModal(p)}
                              className="p-1.5 text-dark-400 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all"
                              title="Edit item"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(p._id)}
                              className="p-1.5 text-dark-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              title="Delete item"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination indicators */}
              {totalPages > 1 && (
                <div className="flex justify-end items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 border border-dark-200 text-xs font-bold rounded-lg hover:bg-dark-50 transition-colors disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-dark-500 font-medium">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 border border-dark-200 text-xs font-bold rounded-lg hover:bg-dark-50 transition-colors disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* CREATE & EDIT MODAL OVERLAY */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card bg-white border border-dark-150 max-w-2xl w-full p-6 space-y-6 shadow-premium relative my-8">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 text-dark-400 hover:text-dark-700 hover:bg-dark-50 rounded-full"
            >
              <X size={18} />
            </button>

            {/* Modal Header */}
            <div>
              <h3 className="text-lg font-black text-dark-900 tracking-tight">
                {editingProduct ? 'Modify Product Specifications' : 'Initiate New Product Catalog'}
              </h3>
              <p className="text-xs text-dark-500">
                Configure details matching active Mongoose schema layouts
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider">Product Name *</label>
                  <input
                    type="text"
                    className="form-input text-xs py-2 px-3"
                    placeholder="e.g. Hand-Knotted Pashmina Shawl"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider">Brand Name *</label>
                  <input
                    type="text"
                    className="form-input text-xs py-2 px-3"
                    placeholder="e.g. Royal Himalayas"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider">Category Select *</label>
                  <select
                    className="form-input text-xs py-2 px-3"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="" disabled>Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.icon || '✨'} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider">Price (₹) *</label>
                    <input
                      type="number"
                      className="form-input text-xs py-2 px-3"
                      placeholder="Selling"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider">MRP (₹) *</label>
                    <input
                      type="number"
                      className="form-input text-xs py-2 px-3"
                      placeholder="Retail"
                      value={mrp}
                      onChange={(e) => setMrp(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider">Stock Qty *</label>
                    <input
                      type="number"
                      className="form-input text-xs py-2 px-3"
                      placeholder="Qty"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider">Detailed Description *</label>
                <textarea
                  className="form-input text-xs py-2 px-3 min-h-[70px] resize-y"
                  placeholder="Elaborate on style patterns, dimensions, active benefits..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              {/* LIVE FLASH SALE TOGGLES */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50/50 p-4 rounded-2xl border border-amber-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="block text-xs font-bold text-dark-900 flex items-center gap-1">
                      ⚡ Live Flash Sale Toggle
                    </span>
                    <span className="block text-[10px] text-dark-500">
                      Enable to highlight this item on the homepage with customized slashed pricing tags.
                    </span>
                  </div>
                  <div className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      id="isOnSale"
                      checked={isOnSale}
                      onChange={(e) => setIsOnSale(e.target.checked)}
                      className="w-4 h-4 rounded text-amber-500 border-amber-300 focus:ring-amber-500"
                    />
                  </div>
                </div>

                {isOnSale && (
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider block">
                      Sale Price (₹) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      className="form-input text-xs py-2 px-3 border-amber-300 focus:border-amber-500 focus:ring-amber-500/20"
                      placeholder="e.g. 799"
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      required={isOnSale}
                    />
                    <span className="text-[9px] text-dark-400 font-semibold block">
                      Must be strictly lower than standard Selling Price (₹{price || 0}) and MRP (₹{mrp || 0}).
                    </span>
                  </div>
                )}
              </div>

              {/* IMAGE UPLOAD SECTION */}
              <div className="space-y-3 bg-dark-50 p-4 rounded-2xl border border-dark-150">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider flex items-center gap-1">
                    <Upload size={13} /> Product Images *
                  </label>
                  <span className="text-[9px] text-dark-400 font-bold">{images.length} of 5 uploaded</span>
                </div>

                {uploadError && (
                  <div className="bg-red-50 text-red-600 text-[10px] p-2.5 rounded-lg flex items-center gap-1.5 font-medium">
                    <AlertTriangle size={13} />
                    <span>{uploadError}</span>
                  </div>
                )}

                {/* Upload Zone */}
                {images.length < 5 && (
                  <div className="relative border-2 border-dashed border-dark-200 hover:border-primary-400 bg-white rounded-xl p-4 text-center cursor-pointer transition-all">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    {uploading ? (
                      <div className="flex flex-col items-center gap-1.5 text-xs text-primary-500 font-semibold justify-center py-2">
                        <Loader2 className="animate-spin" size={18} />
                        <span>Uploading images onto Cloudinary...</span>
                      </div>
                    ) : (
                      <div className="text-xs text-dark-600 space-y-1">
                        <span className="block font-bold">Click or Drag images here to upload</span>
                        <span className="block text-[10px] text-dark-400 font-medium">Supports multiple JPG, PNG (Max 5MB per file)</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Image Previews */}
                {images.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative w-16 h-16 rounded-xl border bg-white p-1 flex items-center justify-center shrink-0">
                        <img src={img.url} alt={`preview ${idx}`} className="max-h-full max-w-full object-contain" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5 shadow hover:bg-red-600 transition-colors"
                          title="Remove image"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Publish Toggle */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublished"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 rounded text-primary-600 border-dark-300 focus:ring-primary-500"
                />
                <label htmlFor="isPublished" className="text-xs font-bold text-dark-700">
                  Publish this product immediately in client-facing catalog collections
                </label>
              </div>

              {/* Form CTAs */}
              <div className="flex justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 border border-dark-200 text-xs font-bold text-dark-600 rounded-xl hover:bg-dark-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating || uploading}
                  className="btn-primary py-2.5 px-6 text-xs font-bold shadow-md uppercase tracking-wider"
                >
                  {isCreating || isUpdating ? (
                    <>
                      <Loader2 className="animate-spin" size={14} /> Fulfilling changes...
                    </>
                  ) : (
                    <>
                      Save Configuration
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
