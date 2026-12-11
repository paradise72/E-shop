import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";
import {
    useProduct,
    useUpdateProduct,
    useDeleteProduct,
    useIncreaseStock,
} from "../hooks/useProducts.js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { FaEdit, FaTrash, FaTimes, FaSave, FaArrowLeft, FaPlus, FaMinus, FaBoxes } from "react-icons/fa";
import toast from "react-hot-toast";
import ProductImage from "../components/ProductImage.jsx";

export const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user } = useAuth();

    const { data, isLoading, isError, error } = useProduct(id);
    const { mutate: updateProductMutation, isPending: isUpdating } = useUpdateProduct();
    const { mutate: deleteProductMutation, isPending: isDeleting } = useDeleteProduct();
    const { mutate: increaseStockMutation, isPending: isIncreasingStock } = useIncreaseStock();

    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        name: "",
        price: "",
        stock: "",
        description: "",
        image: "",
        category: "",
    });
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showRestockModal, setShowRestockModal] = useState(false);
    const [restockAmount, setRestockAmount] = useState(10);
    const [selectedQuantity, setSelectedQuantity] = useState(1);

    const product = data?.product ?? data?.data ?? data;

    const isSellerOwner =
        user?.role === "Seller" &&
        product &&
        ((product.seller?._id || product.seller) === user.userId || !product.seller);

    const canManage = user?.role === "Admin" || isSellerOwner;

    const startEditing = () => {
        setEditForm({
            name: product.name || "",
            price: product.price ?? "",
            stock: product.stock ?? "",
            description: product.description || "",
            image: product.image || "",
            category: product.category?._id || product.category || "",
        });
        setIsEditing(true);
    };

    const handleSaveEdit = (e) => {
        e.preventDefault();
        updateProductMutation(
            {
                id,
                data: {
                    name: editForm.name,
                    price: Number(editForm.price),
                    stock: Number(editForm.stock),
                    description: editForm.description,
                    image: editForm.image,
                    category: editForm.category || product.category,
                },
            },
            {
                onSuccess: () => {
                    toast.success("Product updated successfully!");
                    setIsEditing(false);
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to update product");
                },
            }
        );
    };

    const handleDelete = () => {
        deleteProductMutation(id, {
            onSuccess: () => {
                toast.success("Product deleted successfully");
                navigate("/products");
            },
            onError: (err) => {
                toast.error(err.message || "Failed to delete product");
                setShowDeleteModal(false);
            },
        });
    };

    const handleAddToCart = () => {
        if (!product || Number(product.stock) <= 0) {
            toast.error("This product is out of stock!");
            return;
        }

        const success = addToCart(
            {
                ...product,
                id: product._id || id,
                stock: product.stock,
            },
            selectedQuantity
        );

        if (success) {
            toast.success(`Added ${selectedQuantity} ${product.name} to cart!`);
        } else {
            toast.error("Cannot add more than available stock");
        }
    };

    const handleIncreaseStock = (e) => {
        e.preventDefault();
        const amount = Number(restockAmount);
        if (isNaN(amount) || amount <= 0) {
            toast.error("Please enter a valid stock amount");
            return;
        }

        increaseStockMutation(
            { id, amount },
            {
                onSuccess: () => {
                    toast.success(`Successfully increased stock by +${amount}!`);
                    setShowRestockModal(false);
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to increase stock");
                },
            }
        );
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
                <p className="text-zinc-400">Loading product...</p>
            </div>
        );
    }

    if (isError || !product) {
        return (
            <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center gap-4">
                <p className="text-red-400">{error?.message || "Product not found"}</p>
                <Link to="/products" className="text-zinc-400 hover:underline text-sm flex items-center gap-2">
                    <FaArrowLeft className="text-xs" /> Back to Products
                </Link>
            </div>
        );
    }

    const isOutOfStock = Number(product.stock) <= 0;

    return (
        <div className="min-h-screen bg-zinc-950 text-white p-6 md:p-12">
            <div className="max-w-4xl mx-auto">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                    <Link
                        to="/products"
                        className="text-zinc-400 hover:text-white transition text-sm flex items-center gap-2"
                    >
                        <FaArrowLeft className="text-xs" /> Back to Products
                    </Link>

                    {canManage && (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setShowRestockModal(true)}
                                className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                            >
                                <FaBoxes /> Increase Stock
                            </button>
                            <button
                                onClick={startEditing}
                                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                            >
                                <FaEdit /> Edit Product
                            </button>
                            <button
                                onClick={() => setShowDeleteModal(true)}
                                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                            >
                                <FaTrash /> Delete
                            </button>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-zinc-900 border border-zinc-800 p-6 md:p-8 rounded-2xl shadow-xl">
                    <div className="bg-zinc-800/50 rounded-xl overflow-hidden flex items-center justify-center min-h-[320px] relative">
                        <ProductImage
                            image={product.image}
                            alt={product.name}
                            name={product.name}
                            category={product.category?.name || product.category}
                            className="w-full h-full object-cover max-h-[400px]"
                            fallbackClassName="w-full h-full min-h-[320px]"
                        />

                        <span
                            className={`absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full border backdrop-blur-md ${
                                isOutOfStock
                                    ? "bg-red-500/30 text-red-200 border-red-500/50"
                                    : Number(product.stock) <= 5
                                    ? "bg-amber-500/30 text-amber-200 border-amber-500/50"
                                    : "bg-emerald-500/30 text-emerald-200 border-emerald-500/50"
                            }`}
                        >
                            {isOutOfStock ? "Out of Stock" : `Stock: ${product.stock} left`}
                        </span>
                    </div>

                    <div className="flex flex-col justify-between">
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-xs bg-red-500/15 text-red-400 border border-red-500/30 px-2.5 py-0.5 rounded-full font-medium">
                                    {product.category?.name || "General"}
                                </span>
                                {product.seller?.name && (
                                    <span className="text-xs bg-zinc-800 text-zinc-400 border border-zinc-700 px-2.5 py-0.5 rounded-full">
                                        Seller: {product.seller.name}
                                    </span>
                                )}
                            </div>

                            <h1 className="text-3xl font-black">{product.name}</h1>
                            <p className="text-2xl font-bold text-red-500">
                                RWF {Number(product.price || 0).toLocaleString()}
                            </p>

                            {/* Stock Information Panel */}
                            <div className="p-3 bg-zinc-800/50 border border-zinc-700/60 rounded-xl flex items-center justify-between text-xs">
                                <span className="text-zinc-400">Available Stock:</span>
                                <span className={product.stock > 0 ? "text-emerald-400 font-bold text-sm" : "text-red-400 font-bold text-sm"}>
                                    {product.stock > 0 ? `${product.stock} units in stock` : "Sold Out (0 units)"}
                                </span>
                            </div>

                            <div className="mt-2 border-t border-zinc-800 pt-3">
                                <h3 className="text-xs uppercase tracking-wider text-zinc-500 font-bold mb-1">Description</h3>
                                <p className="text-zinc-400 text-sm leading-relaxed">
                                    {product.description || "No description provided."}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-zinc-800 flex flex-col gap-4">
                            {!isOutOfStock && (
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-zinc-400 font-medium">Quantity:</span>
                                    <div className="flex items-center bg-zinc-800 border border-zinc-700 rounded-xl">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedQuantity((q) => Math.max(1, q - 1))}
                                            className="px-3 py-1.5 text-zinc-300 hover:text-white"
                                        >
                                            <FaMinus className="text-xs" />
                                        </button>
                                        <span className="px-3 text-sm font-semibold">{selectedQuantity}</span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedQuantity((q) => Math.min(product.stock, q + 1))
                                            }
                                            className="px-3 py-1.5 text-zinc-300 hover:text-white"
                                        >
                                            <FaPlus className="text-xs" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-3">
                                <Button
                                    buttonText={isOutOfStock ? "Out of Stock" : "Add to Cart"}
                                    onClick={handleAddToCart}
                                    disabled={isOutOfStock}
                                />
                                <Link to="/cart">
                                    <button
                                        type="button"
                                        className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl border border-zinc-700 transition"
                                    >
                                        View Cart &rarr;
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {isEditing && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl">
                        <div className="flex justify-between items-center mb-5 pb-3 border-b border-zinc-800">
                            <h2 className="text-lg font-bold">Edit Product</h2>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="text-zinc-400 hover:text-white"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleSaveEdit} className="flex flex-col gap-4 text-sm">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-zinc-400 font-medium">Product Name</label>
                                <input
                                    type="text"
                                    required
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-red-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs text-zinc-400 font-medium">Price (RWF)</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        step="0.01"
                                        value={editForm.price}
                                        onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                                        className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-red-500"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs text-zinc-400 font-medium">Stock</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={editForm.stock}
                                        onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                                        className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-red-500"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-zinc-400 font-medium">Image URL</label>
                                <input
                                    type="text"
                                    value={editForm.image}
                                    onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
                                    placeholder="https://..."
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-red-500"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-zinc-400 font-medium">Description</label>
                                <textarea
                                    rows="3"
                                    value={editForm.description}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-red-500 resize-none"
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-zinc-800">
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isUpdating}
                                    className="bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2 rounded-xl transition flex items-center gap-1.5"
                                >
                                    <FaSave /> {isUpdating ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center flex flex-col items-center gap-4">
                        <div className="w-12 h-12 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center text-xl">
                            <FaTrash />
                        </div>
                        <div>
                            <h3 className="text-base font-bold">Delete Product?</h3>
                            <p className="text-xs text-zinc-400 mt-1">
                                Are you sure you want to delete <span className="text-white font-medium">{product.name}</span>? This action cannot be undone.
                            </p>
                        </div>
                        <div className="flex gap-3 w-full mt-2">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white transition"
                            >
                                {isDeleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showRestockModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-800">
                            <h3 className="text-base font-bold flex items-center gap-2 text-white">
                                <FaBoxes className="text-emerald-400" /> Increase Product Stock
                            </h3>
                            <button
                                onClick={() => setShowRestockModal(false)}
                                className="text-zinc-400 hover:text-white"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleIncreaseStock} className="flex flex-col gap-4">
                            <div className="text-xs text-zinc-400">
                                Current stock: <span className="text-emerald-400 font-bold">{product.stock} units</span>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-zinc-300">
                                    Units to add to stock:
                                </label>
                                <div className="flex gap-2">
                                    {[5, 10, 25, 50].map((amt) => (
                                        <button
                                            key={amt}
                                            type="button"
                                            onClick={() => setRestockAmount(amt)}
                                            className={`flex-1 py-1 text-xs rounded-lg border transition ${
                                                restockAmount === amt
                                                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-bold"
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
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2 text-white text-sm outline-none focus:border-emerald-500 mt-1"
                                    placeholder="Enter custom quantity"
                                />
                            </div>

                            <div className="flex gap-3 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowRestockModal(false)}
                                    className="flex-1 py-2 rounded-xl text-xs font-semibold bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isIncreasingStock}
                                    className="flex-1 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition flex items-center justify-center gap-1.5"
                                >
                                    {isIncreasingStock ? "Updating..." : `Add +${restockAmount}`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
export default ProductDetails;