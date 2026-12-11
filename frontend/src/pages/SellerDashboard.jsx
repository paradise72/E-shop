import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
    useMySellerProducts,
    useIncreaseStock,
    useUpdateProduct,
    useDeleteProduct,
} from "../hooks/useProducts.js";
import { useCategories } from "../hooks/useCategories.js";
import {
    FaPlus,
    FaBoxes,
    FaEdit,
    FaTrash,
    FaSearch,
    FaTimes,
    FaSave,
    FaExclamationTriangle,
    FaCheckCircle,
} from "react-icons/fa";
import toast from "react-hot-toast";
import ProductImage from "../components/ProductImage.jsx";

export const SellerDashboard = () => {
    const { user } = useAuth();
    const { data: productsData, isLoading, isError, error } = useMySellerProducts();
    const { data: categoriesData } = useCategories();
    const { mutate: increaseStock, isPending: isIncreasing } = useIncreaseStock();
    const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct();
    const { mutate: deleteProduct, isPending: isDeleting } = useDeleteProduct();

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("ALL");

    // Modal states
    const [restockProduct, setRestockProduct] = useState(null);
    const [restockAmount, setRestockAmount] = useState(10);

    const [editProduct, setEditProduct] = useState(null);
    const [editForm, setEditForm] = useState({
        name: "",
        price: "",
        stock: "",
        category: "",
        description: "",
        image: "",
    });

    const [deleteProductTarget, setDeleteProductTarget] = useState(null);

    const rawProducts = Array.isArray(productsData?.data)
        ? productsData.data
        : Array.isArray(productsData)
        ? productsData
        : [];

    const categories = Array.isArray(categoriesData?.data)
        ? categoriesData.data
        : Array.isArray(categoriesData)
        ? categoriesData
        : [];

    // Filter products
    const filteredProducts = rawProducts.filter((p) => {
        const matchesSearch =
            p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const catId = p.category?._id || p.category;
        const matchesCat = selectedCategory === "ALL" || catId === selectedCategory;
        return matchesSearch && matchesCat;
    });

    // Inventory metrics
    const totalProducts = rawProducts.length;
    const totalUnits = rawProducts.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    const outOfStockCount = rawProducts.filter((p) => Number(p.stock) <= 0).length;
    const lowStockCount = rawProducts.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 5).length;

    // Handlers
    const handleOpenRestock = (product) => {
        setRestockProduct(product);
        setRestockAmount(10);
    };

    const handleConfirmRestock = (e) => {
        e.preventDefault();
        if (!restockProduct) return;

        const amount = Number(restockAmount);
        if (isNaN(amount) || amount <= 0) {
            toast.error("Please enter a valid stock number");
            return;
        }

        increaseStock(
            { id: restockProduct._id, amount },
            {
                onSuccess: () => {
                    toast.success(`Restocked ${restockProduct.name} by +${amount} units!`);
                    setRestockProduct(null);
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to increase stock");
                },
            }
        );
    };

    const handleOpenEdit = (product) => {
        setEditProduct(product);
        setEditForm({
            name: product.name || "",
            price: product.price ?? "",
            stock: product.stock ?? "",
            category: product.category?._id || product.category || "",
            description: product.description || "",
            image: product.image || "",
        });
    };

    const handleConfirmEdit = (e) => {
        e.preventDefault();
        if (!editProduct) return;

        updateProduct(
            {
                id: editProduct._id,
                data: {
                    name: editForm.name.trim(),
                    price: Number(editForm.price),
                    stock: Number(editForm.stock),
                    category: editForm.category,
                    description: editForm.description.trim(),
                    image: editForm.image.trim(),
                },
            },
            {
                onSuccess: () => {
                    toast.success("Product updated successfully!");
                    setEditProduct(null);
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to update product");
                },
            }
        );
    };

    const handleConfirmDelete = () => {
        if (!deleteProductTarget) return;

        deleteProduct(deleteProductTarget._id, {
            onSuccess: () => {
                toast.success("Product deleted successfully!");
                setDeleteProductTarget(null);
            },
            onError: (err) => {
                toast.error(err.message || "Failed to delete product");
                setDeleteProductTarget(null);
            },
        });
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-white p-6 md:p-12">
            <div className="max-w-6xl mx-auto flex flex-col gap-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                                Seller Portal
                            </span>
                            <span className="text-zinc-500 text-xs">Logged in as {user?.name}</span>
                        </div>
                        <h1 className="text-3xl font-black tracking-tight mt-1">My Products & Stock</h1>
                        <p className="text-zinc-400 text-xs mt-0.5">
                            Manage, update, and increase stock of your products
                        </p>
                    </div>

                    <Link
                        to="/create-products"
                        className="bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-red-500/20"
                    >
                        <FaPlus /> + Add New Product
                    </Link>
                </div>

                {/* Metrics Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
                        <span className="text-zinc-400 text-xs font-medium">My Products</span>
                        <div className="mt-2">
                            <span className="text-2xl font-black text-white">{totalProducts}</span>
                            <p className="text-[11px] text-zinc-500 mt-0.5">Active listings</p>
                        </div>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
                        <span className="text-zinc-400 text-xs font-medium">Total Inventory</span>
                        <div className="mt-2">
                            <span className="text-2xl font-black text-emerald-400">{totalUnits}</span>
                            <p className="text-[11px] text-zinc-500 mt-0.5">Units in warehouse</p>
                        </div>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
                        <span className="text-zinc-400 text-xs font-medium">Low Stock</span>
                        <div className="mt-2">
                            <span className="text-2xl font-black text-amber-400">{lowStockCount}</span>
                            <p className="text-[11px] text-zinc-500 mt-0.5">&le; 5 units remaining</p>
                        </div>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
                        <span className="text-zinc-400 text-xs font-medium">Out of Stock</span>
                        <div className="mt-2">
                            <span className="text-2xl font-black text-red-500">{outOfStockCount}</span>
                            <p className="text-[11px] text-zinc-500 mt-0.5">Needs immediate restock</p>
                        </div>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-zinc-900/60 border border-zinc-800 p-3.5 rounded-2xl">
                    <div className="relative flex items-center w-full sm:max-w-sm">
                        <FaSearch className="absolute left-3.5 text-zinc-500 text-xs" />
                        <input
                            type="text"
                            placeholder="Search your products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-zinc-800/80 border border-zinc-700 pl-9 pr-3.5 py-1.5 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:border-red-500"
                        />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <span className="text-xs text-zinc-400 shrink-0">Category:</span>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-red-500 w-full sm:w-auto"
                        >
                            <option value="ALL">All Categories</option>
                            {categories.map((c) => (
                                <option key={c._id} value={c._id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Product List / Table */}
                {isLoading ? (
                    <div className="text-center py-20 text-zinc-400 text-sm">
                        Loading your products...
                    </div>
                ) : isError ? (
                    <div className="text-center py-12 text-red-400 text-sm">
                        {error.message || "Failed to load seller products"}
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center flex flex-col items-center gap-3">
                        <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-600 text-2xl">
                            <FaBoxes />
                        </div>
                        <h3 className="text-lg font-bold">No Products Found</h3>
                        <p className="text-zinc-400 text-xs max-w-sm">
                            {searchTerm
                                ? "No products match your search query."
                                : "You haven't listed any products yet. Add your first product to start selling!"}
                        </p>
                        <Link
                            to="/create-products"
                            className="mt-2 bg-red-500 hover:bg-red-600 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition"
                        >
                            + Add Product Now
                        </Link>
                    </div>
                ) : (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-zinc-800/60 border-b border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px]">
                                    <tr>
                                        <th className="py-3.5 px-4 font-semibold">Product</th>
                                        <th className="py-3.5 px-4 font-semibold">Category</th>
                                        <th className="py-3.5 px-4 font-semibold">Price</th>
                                        <th className="py-3.5 px-4 font-semibold">Stock Level</th>
                                        <th className="py-3.5 px-4 font-semibold">Status</th>
                                        <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800/80">
                                    {filteredProducts.map((p) => {
                                        const stock = Number(p.stock) || 0;
                                        const isOut = stock <= 0;
                                        const isLow = stock > 0 && stock <= 5;

                                        return (
                                            <tr key={p._id} className="hover:bg-zinc-800/30 transition">
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 rounded-xl bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700/60 flex items-center justify-center">
                                                            <ProductImage
                                                                image={p.image}
                                                                alt={p.name}
                                                                name={p.name}
                                                                category={p.category?.name || p.category}
                                                                className="w-full h-full object-cover"
                                                                fallbackClassName="w-full h-full"
                                                            />
                                                        </div>
                                                        <div>
                                                            <Link
                                                                to={`/products/${p._id}`}
                                                                className="font-bold text-white hover:text-red-400 transition"
                                                            >
                                                                {p.name}
                                                            </Link>
                                                            <p className="text-[11px] text-zinc-500 line-clamp-1 max-w-[200px]">
                                                                {p.description}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="py-3 px-4 text-zinc-300 font-medium">
                                                    {p.category?.name || "Uncategorized"}
                                                </td>

                                                <td className="py-3 px-4 font-bold text-red-400">
                                                    RWF {Number(p.price || 0).toLocaleString()}
                                                </td>

                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`font-black text-sm ${
                                                                isOut
                                                                    ? "text-red-400"
                                                                    : isLow
                                                                    ? "text-amber-400"
                                                                    : "text-emerald-400"
                                                            }`}
                                                        >
                                                            {stock}
                                                        </span>
                                                        <span className="text-[10px] text-zinc-500">units</span>
                                                    </div>
                                                </td>

                                                <td className="py-3 px-4">
                                                    <span
                                                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                                                            isOut
                                                                ? "bg-red-500/20 text-red-300 border-red-500/30"
                                                                : isLow
                                                                ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                                                : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                                        }`}
                                                    >
                                                        {isOut ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}
                                                    </span>
                                                </td>

                                                <td className="py-3 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {/* Restock Button */}
                                                        <button
                                                            onClick={() => handleOpenRestock(p)}
                                                            className="bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                                                            title="Increase stock"
                                                        >
                                                            <FaBoxes className="text-[10px]" /> + Stock
                                                        </button>

                                                        {/* Edit Button */}
                                                        <button
                                                            onClick={() => handleOpenEdit(p)}
                                                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 p-2 rounded-lg text-xs transition"
                                                            title="Edit product"
                                                        >
                                                            <FaEdit />
                                                        </button>

                                                        {/* Delete Button */}
                                                        <button
                                                            onClick={() => setDeleteProductTarget(p)}
                                                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 p-2 rounded-lg text-xs transition"
                                                            title="Delete product"
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Restock Modal */}
            {restockProduct && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-800">
                            <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                                <FaBoxes className="text-emerald-400" /> Quick Stock Increase
                            </h3>
                            <button
                                onClick={() => setRestockProduct(null)}
                                className="text-zinc-400 hover:text-white"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleConfirmRestock} className="flex flex-col gap-4 text-xs">
                            <div className="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700/60">
                                <span className="text-zinc-400">Product:</span>
                                <p className="font-bold text-white text-sm mt-0.5 truncate">{restockProduct.name}</p>
                                <div className="flex justify-between mt-2 pt-2 border-t border-zinc-700 text-[11px]">
                                    <span className="text-zinc-400">Current Stock:</span>
                                    <span className="text-emerald-400 font-bold">{restockProduct.stock} units</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="font-semibold text-zinc-300">
                                    Select or enter amount to add:
                                </label>
                                <div className="grid grid-cols-4 gap-1.5">
                                    {[5, 10, 25, 50].map((amt) => (
                                        <button
                                            key={amt}
                                            type="button"
                                            onClick={() => setRestockAmount(amt)}
                                            className={`py-1.5 rounded-lg border font-bold transition ${
                                                restockAmount === amt
                                                    ? "bg-emerald-500/25 text-emerald-300 border-emerald-500"
                                                    : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-white"
                                            }`}
                                        >
                                            +{amt}
                                        </button>
                                    ))}
                                </div>
                                <input
                                    type="number"
                                    min="1"
                                    value={restockAmount}
                                    onChange={(e) => setRestockAmount(Math.max(1, Number(e.target.value)))}
                                    placeholder="Custom amount"
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-emerald-500 mt-1"
                                />
                            </div>

                            <div className="flex gap-2.5 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setRestockProduct(null)}
                                    className="flex-1 py-2 rounded-xl font-semibold bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isIncreasing}
                                    className="flex-1 py-2 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition disabled:opacity-50"
                                >
                                    {isIncreasing ? "Updating..." : `Add +${restockAmount}`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Product Modal */}
            {editProduct && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-800">
                            <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                                <FaEdit className="text-red-500" /> Edit Product
                            </h3>
                            <button
                                onClick={() => setEditProduct(null)}
                                className="text-zinc-400 hover:text-white"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleConfirmEdit} className="flex flex-col gap-3.5 text-xs">
                            <div className="flex flex-col gap-1">
                                <label className="font-semibold text-zinc-300">Product Name</label>
                                <input
                                    type="text"
                                    required
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1">
                                    <label className="font-semibold text-zinc-300">Price (RWF)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        value={editForm.price}
                                        onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                                        className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="font-semibold text-zinc-300">Stock Quantity</label>
                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        value={editForm.stock}
                                        onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                                        className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="font-semibold text-zinc-300">Category</label>
                                <select
                                    required
                                    value={editForm.category}
                                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                                >
                                    <option value="">Select a category</option>
                                    {categories.map((c) => (
                                        <option key={c._id} value={c._id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="font-semibold text-zinc-300">Image URL</label>
                                <input
                                    type="text"
                                    value={editForm.image}
                                    onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="font-semibold text-zinc-300">Description</label>
                                <textarea
                                    rows="3"
                                    value={editForm.description}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 resize-none"
                                />
                            </div>

                            <div className="flex justify-end gap-2.5 mt-2 pt-2 border-t border-zinc-800">
                                <button
                                    type="button"
                                    onClick={() => setEditProduct(null)}
                                    className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isUpdating}
                                    className="bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2 rounded-xl transition disabled:opacity-50"
                                >
                                    {isUpdating ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteProductTarget && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center flex flex-col items-center gap-3">
                        <div className="w-12 h-12 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center text-xl">
                            <FaTrash />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-white">Delete Product?</h3>
                            <p className="text-xs text-zinc-400 mt-1">
                                Are you sure you want to delete <span className="text-white font-semibold">"{deleteProductTarget.name}"</span>?
                            </p>
                        </div>
                        <div className="flex gap-2.5 w-full mt-3">
                            <button
                                onClick={() => setDeleteProductTarget(null)}
                                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-zinc-800 text-zinc-300 hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={isDeleting}
                                className="flex-1 py-2 rounded-xl text-xs font-bold bg-red-500 hover:bg-red-600 text-white disabled:opacity-50"
                            >
                                {isDeleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SellerDashboard;
