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
  PackageCheck,
  Percent,
  TrendingUp,
  Boxes,
  FileSpreadsheet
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-3">
          <AdminSidebar />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200/60">
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-dark-900 tracking-tight flex items-center gap-2">
                <Boxes className="text-primary-500 animate-pulse-slow" size={24} />
                <span>Warehouse Catalog</span>
              </h1>
              <p className="text-xs text-dark-500 font-medium">Add, synchronize, and balance inventory specifications</p>
            </div>
            <button
              onClick={openCreateModal}
              className="btn-primary py-2.5 px-5 text-[10px] font-black flex items-center gap-1.5 shadow-md uppercase tracking-wider bg-primary-500 hover:bg-primary-600 border-0 rounded-xl"
            >
              <Plus size={14} /> <span>Create Specification</span>
            </button>
          </div>

          {/* Table display */}
          {productsLoading ? (
            <div className="py-12"><Loader /></div>
          ) : products.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-2xl p-6">
              <PackageCheck className="mx-auto text-dark-300 mb-3 animate-bounce" size={36} />
              <h3 className="text-base font-extrabold text-dark-900">Zero seed items found</h3>
              <p className="text-xs text-dark-550 max-w-xs mx-auto mt-1 mb-6">
                Click create product above to start populating your catalog with custom garment layouts.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-slate-200/60 bg-white shadow-premium">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 text-dark-400 font-extrabold uppercase border-b border-slate-200/50 text-[10px] tracking-wider">
                      <th className="p-4">Item Details</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Selling Tag</th>
                      <th className="p-4">MRP (Retail)</th>
                      <th className="p-4">Stock Status</th>
                      <th className="p-4 text-center">Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-dark-750">
                    {products.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50/30 transition-colors duration-200 group">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl border border-slate-100 p-0.5 shrink-0 bg-slate-50 flex items-center justify-center overflow-hidden">
                              <img
                                src={p.images?.[0]?.url || 'https://via.placeholder.com/40'}
                                alt={p.name}
                                className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                            <div className="space-y-0.5 truncate max-w-[220px]">
                              <span className="block font-black text-dark-900 text-xs truncate" title={p.name}>
                                {p.name}
                              </span>
                              <span className="block text-[9px] text-dark-400 font-extrabold uppercase tracking-wide">
                                By {p.brand}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-dark-900 font-bold text-xs">
                          {p.category?.name || 'Garment Curated'}
                        </td>
                        <td className="p-4 font-black text-dark-900">
                          ₹{p.price.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4 text-dark-400 line-through font-medium">
                          ₹{p.mrp.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4">
                          {p.stock <= 0 ? (
                            <span className="text-[9px] bg-rose-50 text-rose-600 border border-rose-100 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              Sold Out
                            </span>
                          ) : p.stock < 5 ? (
                            <span className="text-[9px] bg-amber-50 text-amber-600 border border-amber-100 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                              Only {p.stock} Left
                            </span>
                          ) : (
                            <span className="text-[9px] bg-emerald-50 text-emerald-600 border border-emerald-100 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              In Stock ({p.stock})
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEditModal(p)}
                              className="p-2 text-dark-500 hover:text-primary-500 hover:bg-primary-50 border border-transparent hover:border-primary-100/50 rounded-xl transition-all duration-200"
                              title="Edit specifications"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => handleDelete(p._id)}
                              className="p-2 text-dark-500 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100/50 rounded-xl transition-all duration-200"
                              title="Delete specifications"
                            >
                              <Trash2 size={13} />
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
                <div className="flex justify-end items-center gap-2 pt-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3.5 py-2 border border-slate-200 text-[10px] uppercase tracking-wider font-extrabold text-dark-600 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-dark-500 font-extrabold px-2">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3.5 py-2 border border-slate-200 text-[10px] uppercase tracking-wider font-extrabold text-dark-600 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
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
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card bg-white border border-slate-200/65 max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative my-8 animate-scale-up rounded-2xl">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 text-dark-400 hover:text-dark-700 hover:bg-slate-50 rounded-xl border border-transparent hover:border-slate-200 transition-colors"
            >
              <X size={16} />
            </button>

            {/* Modal Header */}
            <div className="pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-dark-900 tracking-tight">
                {editingProduct ? 'Modify Product Specifications' : 'Initiate New Product Catalog'}
              </h3>
              <p className="text-[10px] text-dark-400 font-medium mt-0.5">
                Configure garment schema attributes matching standard store parameters.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">Product Name *</label>
                  <input
                    type="text"
                    className="form-input text-xs py-2.5 px-3.5"
                    placeholder="e.g. Hand-Knotted Pashmina Shawl"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">Brand Name *</label>
                  <input
                    type="text"
                    className="form-input text-xs py-2.5 px-3.5"
                    placeholder="e.g. Royal Himalayas"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">Category Select *</label>
                  <select
                    className="form-input text-xs py-2.5 px-3.5 bg-white"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="" disabled>Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">Price (₹) *</label>
                    <input
                      type="number"
                      className="form-input text-xs py-2.5 px-2"
                      placeholder="Selling"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">MRP (₹) *</label>
                    <input
                      type="number"
                      className="form-input text-xs py-2.5 px-2"
                      placeholder="Retail"
                      value={mrp}
                      onChange={(e) => setMrp(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">Stock Qty *</label>
                    <input
                      type="number"
                      className="form-input text-xs py-2.5 px-2"
                      placeholder="Qty"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">Detailed Description *</label>
                <textarea
                  className="form-input text-xs py-2.5 px-3.5 min-h-[70px] resize-y"
                  placeholder="Elaborate on style patterns, dimensions, active benefits..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              {/* LIVE FLASH SALE TOGGLES */}
              <div className="bg-gradient-to-r from-amber-500/5 to-orange-500/5 p-4 rounded-xl border border-amber-200/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="block text-xs font-black text-dark-900 flex items-center gap-1">
                      ⚡ Live Flash Sale Toggle
                    </span>
                    <span className="block text-[9px] text-dark-500 font-medium">
                      Enable to highlight this item on the homepage with customized slashed pricing tags.
                    </span>
                  </div>
                  <div className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      id="isOnSale"
                      checked={isOnSale}
                      onChange={(e) => setIsOnSale(e.target.checked)}
                      className="w-4 h-4 rounded text-amber-500 border-amber-300 focus:ring-amber-500/25 cursor-pointer"
                    />
                  </div>
                </div>

                {isOnSale && (
                  <div className="space-y-1.5 animate-scale-up">
                    <label className="text-[9px] font-black text-dark-500 uppercase tracking-widest block">
                      Sale Price (₹) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      className="form-input text-xs py-2 px-3 border-amber-300 focus:border-amber-500 focus:ring-amber-500/10"
                      placeholder="e.g. 799"
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      required={isOnSale}
                    />
                    <span className="text-[9px] text-dark-400 font-extrabold block">
                      Must be strictly lower than standard Selling Price (₹{price || 0}) and MRP (₹{mrp || 0}).
                    </span>
                  </div>
                )}
              </div>

              {/* IMAGE UPLOAD SECTION */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black text-dark-500 uppercase tracking-widest flex items-center gap-1">
                    <Upload size={12} /> Product Images *
                  </label>
                  <span className="text-[9px] text-dark-400 font-black">{images.length} of 5 uploaded</span>
                </div>

                {uploadError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-600 text-[10px] p-2.5 rounded-xl flex items-center gap-1.5 font-bold">
                    <AlertTriangle size={12} />
                    <span>{uploadError}</span>
                  </div>
                )}

                {/* Upload Zone */}
                {images.length < 5 && (
                  <div className="relative border-2 border-dashed border-slate-200 hover:border-primary-400 bg-white rounded-xl p-4 text-center cursor-pointer transition-all duration-300">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />
                    {uploading ? (
                      <div className="flex flex-col items-center gap-1.5 text-xs text-primary-500 font-black justify-center py-2">
                        <Loader2 className="animate-spin" size={16} />
                        <span className="tracking-wide uppercase text-[10px]">Cloudinary Synchronizing...</span>
                      </div>
                    ) : (
                      <div className="text-xs text-dark-600 space-y-1.5 py-1">
                        <span className="block font-black text-dark-800 text-[10px] uppercase tracking-wider">Drag and drop images here</span>
                        <span className="block text-[9px] text-dark-400 font-extrabold uppercase tracking-wide">Supports multiple JPG, PNG (Max 5MB)</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Image Previews */}
                {images.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative w-14 h-14 rounded-xl border border-slate-200/80 bg-white p-1 flex items-center justify-center shrink-0 shadow-sm overflow-hidden group">
                        <img src={img.url} alt={`preview ${idx}`} className="max-h-full max-w-full object-contain" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full p-0.5 shadow hover:bg-rose-600 transition-colors z-20"
                          title="Remove image"
                        >
                          <X size={9} />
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
                  className="w-4 h-4 rounded text-primary-500 border-slate-350 focus:ring-primary-500/20 cursor-pointer"
                />
                <label htmlFor="isPublished" className="text-[10px] font-black text-dark-600 uppercase tracking-wide cursor-pointer">
                  Publish this product immediately in client-facing catalog collections
                </label>
              </div>

              {/* Form CTAs */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 border border-slate-255 text-[10px] uppercase tracking-widest font-black text-dark-600 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating || uploading}
                  className="btn-primary py-2.5 px-6 text-[10px] font-black shadow-md uppercase tracking-wider border-0"
                >
                  {isCreating || isUpdating ? (
                    <>
                      <Loader2 className="animate-spin" size={12} /> Syncing Specs...
                    </>
                  ) : (
                    <>
                      Save Specs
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
