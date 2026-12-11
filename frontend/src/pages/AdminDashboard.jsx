import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
    useTransactions,
    useTransactionStats,
    useAllOrders,
    useUpdateOrderStatus,
} from "../hooks/useTransactions.js";
import {
    useProducts,
    useCreateProduct,
    useUpdateProduct,
    useDeleteProduct,
    useIncreaseStock,
} from "../hooks/useProducts.js";
import {
    useCategories,
    useCreateCategory,
    useUpdateCategory,
    useDeleteCategory,
} from "../hooks/useCategories.js";
import {
    FaReceipt,
    FaBoxes,
    FaLayerGroup,
    FaSearch,
    FaPlus,
    FaEdit,
    FaTrash,
    FaTimes,
    FaEye,
    FaCheckCircle,
    FaMoneyBillWave,
    FaShoppingCart,
    FaCreditCard,
    FaMobileAlt,
    FaUniversity,
} from "react-icons/fa";
import toast from "react-hot-toast";
import ProductImage from "../components/ProductImage.jsx";

export const AdminDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState("transactions"); // "transactions" | "products" | "categories"

    // Queries
    const { data: transactionsData, isLoading: isLoadingTx } = useTransactions();
    const { data: statsData, isLoading: isLoadingStats } = useTransactionStats();
    const { data: productsData, isLoading: isLoadingProducts } = useProducts();
    const { data: categoriesData, isLoading: isLoadingCategories } = useCategories();

    // Mutations
    const { mutate: updateOrderStatus, isPending: isUpdatingOrderStatus } = useUpdateOrderStatus();
    const { mutate: updateProduct, isPending: isUpdatingProduct } = useUpdateProduct();
    const { mutate: deleteProduct, isPending: isDeletingProduct } = useDeleteProduct();
    const { mutate: increaseStock, isPending: isIncreasingStock } = useIncreaseStock();

    const { mutate: createCategory, isPending: isCreatingCat } = useCreateCategory();
    const { mutate: updateCategory, isPending: isUpdatingCat } = useUpdateCategory();
    const { mutate: deleteCategory, isPending: isDeletingCat } = useDeleteCategory();

    // Filters
    const [txSearch, setTxSearch] = useState("");
    const [txMethodFilter, setTxMethodFilter] = useState("ALL");
    const [productSearch, setProductSearch] = useState("");
    const [categorySearch, setCategorySearch] = useState("");

    // Modals
    const [selectedTxDetail, setSelectedTxDetail] = useState(null);

    // Product Modals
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

    // Category Modals
    const [showCreateCatModal, setShowCreateCatModal] = useState(false);
    const [catName, setCatName] = useState("");
    const [catDesc, setCatDesc] = useState("");
    const [editCatTarget, setEditCatTarget] = useState(null);
    const [deleteCatTarget, setDeleteCatTarget] = useState(null);

    // Data parsing
    const transactions = Array.isArray(transactionsData?.data)
        ? transactionsData.data
        : Array.isArray(transactionsData)
        ? transactionsData
        : [];

    const products = Array.isArray(productsData?.data)
        ? productsData.data
        : Array.isArray(productsData)
        ? productsData
        : [];

    const categories = Array.isArray(categoriesData?.data)
        ? categoriesData.data
        : Array.isArray(categoriesData)
        ? categoriesData
        : [];

    // Filter transactions
    const filteredTx = transactions.filter((t) => {
        const matchesMethod = txMethodFilter === "ALL" || t.method === txMethodFilter;
        const searchLower = txSearch.toLowerCase();
        const matchesSearch =
            (t.transactionId && t.transactionId.toLowerCase().includes(searchLower)) ||
            (t.customer?.firstName && t.customer.firstName.toLowerCase().includes(searchLower)) ||
            (t.customer?.lastName && t.customer.lastName.toLowerCase().includes(searchLower)) ||
            (t.customer?.email && t.customer.email.toLowerCase().includes(searchLower));
        return matchesMethod && (!txSearch || matchesSearch);
    });

    // Filter products
    const filteredProducts = products.filter((p) => {
        const searchLower = productSearch.toLowerCase();
        return (
            p.name?.toLowerCase().includes(searchLower) ||
            p.description?.toLowerCase().includes(searchLower) ||
            p.category?.name?.toLowerCase().includes(searchLower)
        );
    });

    // Filter categories
    const filteredCategories = categories.filter((c) =>
        c.name?.toLowerCase().includes(categorySearch.toLowerCase())
    );

    // Stats calculations
    const totalRevenue =
        statsData?.totalRevenue ??
        transactions.reduce((sum, t) => (t.status === "SUCCESS" ? sum + (Number(t.amount) || 0) : sum), 0);
    const totalTxCount = statsData?.totalTransactions ?? transactions.length;

    // --- Product Handlers ---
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
                    toast.success(`Increased stock of "${restockProduct.name}" by +${amount}`);
                    setRestockProduct(null);
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to increase stock");
                },
            }
        );
    };

    const handleOpenEditProduct = (p) => {
        setEditProduct(p);
        setEditForm({
            name: p.name || "",
            price: p.price ?? "",
            stock: p.stock ?? "",
            category: p.category?._id || p.category || "",
            description: p.description || "",
            image: p.image || "",
        });
    };

    const handleConfirmEditProduct = (e) => {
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

    const handleConfirmDeleteProduct = () => {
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

    // --- Category Handlers ---
    const handleCreateCategory = (e) => {
        e.preventDefault();
        if (!catName.trim()) {
            toast.error("Category name is required");
            return;
        }

        createCategory(
            { name: catName.trim(), description: catDesc.trim() },
            {
                onSuccess: () => {
                    toast.success("Category created successfully!");
                    setCatName("");
                    setCatDesc("");
                    setShowCreateCatModal(false);
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to create category");
                },
            }
        );
    };

    const handleOpenEditCategory = (c) => {
        setEditCatTarget(c);
        setCatName(c.name || "");
        setCatDesc(c.description || "");
    };

    const handleConfirmEditCategory = (e) => {
        e.preventDefault();
        if (!editCatTarget) return;

        updateCategory(
            { id: editCatTarget._id, data: { name: catName.trim(), description: catDesc.trim() } },
            {
                onSuccess: () => {
                    toast.success("Category updated successfully!");
                    setEditCatTarget(null);
                    setCatName("");
                    setCatDesc("");
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to update category");
                },
            }
        );
    };

    const handleConfirmDeleteCategory = () => {
        if (!deleteCatTarget) return;

        deleteCategory(deleteCatTarget._id, {
            onSuccess: () => {
                toast.success("Category deleted successfully!");
                setDeleteCatTarget(null);
            },
            onError: (err) => {
                toast.error(err.message || "Failed to delete category");
                setDeleteCatTarget(null);
            },
        });
    };

    const handleChangeOrderStatus = (orderId, newStatus) => {
        updateOrderStatus(
            { orderId, status: newStatus },
            {
                onSuccess: () => {
                    toast.success(`Order status updated to ${newStatus}`);
                    if (selectedTxDetail?.order?._id === orderId) {
                        setSelectedTxDetail((prev) => ({
                            ...prev,
                            order: { ...prev.order, status: newStatus },
                        }));
                    }
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to update order status");
                },
            }
        );
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-white p-6 md:p-12">
            <div className="max-w-6xl mx-auto flex flex-col gap-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/20">
                                Admin Control Center
                            </span>
                            <span className="text-zinc-500 text-xs">Logged in as {user?.name}</span>
                        </div>
                        <h1 className="text-3xl font-black tracking-tight mt-1">Platform Management</h1>
                        <p className="text-zinc-400 text-xs mt-0.5">
                            Manage all products, categories, and view all app transactions
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {activeTab === "products" && (
                            <Link
                                to="/create-products"
                                className="bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2 rounded-xl text-xs transition flex items-center gap-1.5"
                            >
                                <FaPlus /> Add Product
                            </Link>
                        )}
                        {activeTab === "categories" && (
                            <button
                                onClick={() => {
                                    setCatName("");
                                    setCatDesc("");
                                    setShowCreateCatModal(true);
                                }}
                                className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition flex items-center gap-1.5"
                            >
                                <FaPlus /> Add Category
                            </button>
                        )}
                    </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
                        <span className="text-zinc-400 text-xs font-medium">Total Transactions</span>
                        <div className="mt-2 flex items-baseline justify-between">
                            <span className="text-2xl font-black text-white">{totalTxCount}</span>
                            <FaReceipt className="text-zinc-600 text-sm" />
                        </div>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
                        <span className="text-zinc-400 text-xs font-medium">Total App Revenue</span>
                        <div className="mt-2 flex items-baseline justify-between">
                            <span className="text-2xl font-black text-emerald-400">
                                RWF {totalRevenue.toLocaleString()}
                            </span>
                            <FaMoneyBillWave className="text-emerald-500/40 text-sm" />
                        </div>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
                        <span className="text-zinc-400 text-xs font-medium">Total Products</span>
                        <div className="mt-2 flex items-baseline justify-between">
                            <span className="text-2xl font-black text-blue-400">{products.length}</span>
                            <FaBoxes className="text-blue-500/40 text-sm" />
                        </div>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
                        <span className="text-zinc-400 text-xs font-medium">Categories</span>
                        <div className="mt-2 flex items-baseline justify-between">
                            <span className="text-2xl font-black text-purple-400">{categories.length}</span>
                            <FaLayerGroup className="text-purple-500/40 text-sm" />
                        </div>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex border-b border-zinc-800 gap-6 text-sm font-semibold">
                    <button
                        onClick={() => setActiveTab("transactions")}
                        className={`pb-3 flex items-center gap-2 transition cursor-pointer relative ${
                            activeTab === "transactions"
                                ? "text-red-500 font-bold"
                                : "text-zinc-400 hover:text-white"
                        }`}
                    >
                        <FaReceipt />
                        <span>All Transactions ({transactions.length})</span>
                        {activeTab === "transactions" && (
                            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500 rounded-full" />
                        )}
                    </button>

                    <button
                        onClick={() => setActiveTab("products")}
                        className={`pb-3 flex items-center gap-2 transition cursor-pointer relative ${
                            activeTab === "products"
                                ? "text-red-500 font-bold"
                                : "text-zinc-400 hover:text-white"
                        }`}
                    >
                        <FaBoxes />
                        <span>Products Management ({products.length})</span>
                        {activeTab === "products" && (
                            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500 rounded-full" />
                        )}
                    </button>

                    <button
                        onClick={() => setActiveTab("categories")}
                        className={`pb-3 flex items-center gap-2 transition cursor-pointer relative ${
                            activeTab === "categories"
                                ? "text-red-500 font-bold"
                                : "text-zinc-400 hover:text-white"
                        }`}
                    >
                        <FaLayerGroup />
                        <span>Categories CRUD ({categories.length})</span>
                        {activeTab === "categories" && (
                            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500 rounded-full" />
                        )}
                    </button>
                </div>

                {/* --- TAB 1: ALL TRANSACTIONS --- */}
                {activeTab === "transactions" && (
                    <div className="flex flex-col gap-4">
                        {/* Search and Filters */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-zinc-900/60 border border-zinc-800 p-3.5 rounded-2xl">
                            <div className="relative flex items-center w-full sm:max-w-sm">
                                <FaSearch className="absolute left-3.5 text-zinc-500 text-xs" />
                                <input
                                    type="text"
                                    placeholder="Search by Transaction ID or Customer..."
                                    value={txSearch}
                                    onChange={(e) => setTxSearch(e.target.value)}
                                    className="w-full bg-zinc-800/80 border border-zinc-700 pl-9 pr-3.5 py-1.5 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:border-red-500"
                                />
                            </div>

                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <span className="text-xs text-zinc-400">Payment Method:</span>
                                <select
                                    value={txMethodFilter}
                                    onChange={(e) => setTxMethodFilter(e.target.value)}
                                    className="bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-red-500"
                                >
                                    <option value="ALL">All Methods</option>
                                    <option value="MOMO">Mobile Money (MOMO)</option>
                                    <option value="CARD">Credit/Debit Card</option>
                                    <option value="BANK_TRANSFER">Bank Transfer</option>
                                </select>
                            </div>
                        </div>

                        {/* Transactions Table */}
                        {isLoadingTx ? (
                            <div className="text-center py-20 text-zinc-400 text-sm">
                                Loading all app transactions...
                            </div>
                        ) : filteredTx.length === 0 ? (
                            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center flex flex-col items-center gap-3">
                                <FaReceipt className="text-zinc-600 text-4xl" />
                                <h3 className="text-lg font-bold">No Transactions Found</h3>
                                <p className="text-zinc-400 text-xs">
                                    {txSearch
                                        ? "No transactions match your search filter."
                                        : "No transactions have been recorded on the app yet."}
                                </p>
                            </div>
                        ) : (
                            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-zinc-800/60 border-b border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px]">
                                            <tr>
                                                <th className="py-3.5 px-4 font-semibold">Transaction ID</th>
                                                <th className="py-3.5 px-4 font-semibold">Customer</th>
                                                <th className="py-3.5 px-4 font-semibold">Date & Time</th>
                                                <th className="py-3.5 px-4 font-semibold">Method</th>
                                                <th className="py-3.5 px-4 font-semibold">Amount</th>
                                                <th className="py-3.5 px-4 font-semibold">Status</th>
                                                <th className="py-3.5 px-4 font-semibold text-right">Details</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-zinc-800/80">
                                            {filteredTx.map((tx) => {
                                                const custName =
                                                    tx.customer?.firstName && tx.customer?.lastName
                                                        ? `${tx.customer.firstName} ${tx.customer.lastName}`
                                                        : tx.customer?.user?.name || "Customer";
                                                const custEmail = tx.customer?.email || tx.customer?.user?.email || "N/A";
                                                const dateStr = new Date(tx.createdAt || Date.now()).toLocaleDateString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                });

                                                return (
                                                    <tr key={tx._id} className="hover:bg-zinc-800/30 transition">
                                                        <td className="py-3.5 px-4 font-mono font-bold text-zinc-200">
                                                            {tx.transactionId
                                                                ? `${tx.transactionId.slice(0, 10)}...`
                                                                : `TXN-${tx._id.slice(-6)}`}
                                                        </td>

                                                        <td className="py-3.5 px-4">
                                                            <div className="flex flex-col">
                                                                <span className="font-bold text-white">{custName}</span>
                                                                <span className="text-[11px] text-zinc-500">{custEmail}</span>
                                                            </div>
                                                        </td>

                                                        <td className="py-3.5 px-4 text-zinc-400 text-[11px]">
                                                            {dateStr}
                                                        </td>

                                                        <td className="py-3.5 px-4">
                                                            <span className="flex items-center gap-1.5 font-medium text-zinc-300">
                                                                {tx.method === "MOMO" && <FaMobileAlt className="text-amber-400" />}
                                                                {tx.method === "CARD" && <FaCreditCard className="text-blue-400" />}
                                                                {tx.method === "BANK_TRANSFER" && <FaUniversity className="text-emerald-400" />}
                                                                <span>{tx.method}</span>
                                                            </span>
                                                        </td>

                                                        <td className="py-3.5 px-4 font-black text-red-400 text-sm">
                                                            RWF {Number(tx.amount || 0).toLocaleString()}
                                                        </td>

                                                        <td className="py-3.5 px-4">
                                                            <span
                                                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                                                                    tx.status === "SUCCESS"
                                                                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                                                        : tx.status === "PENDING"
                                                                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                                                                        : "bg-red-500/20 text-red-300 border-red-500/40"
                                                                }`}
                                                            >
                                                                {tx.status}
                                                            </span>
                                                        </td>

                                                        <td className="py-3.5 px-4 text-right">
                                                            <button
                                                                onClick={() => setSelectedTxDetail(tx)}
                                                                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1 ml-auto cursor-pointer"
                                                            >
                                                                <FaEye className="text-[10px]" /> View
                                                            </button>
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
                )}

                {/* --- TAB 2: PRODUCTS MANAGEMENT (CRUD) --- */}
                {activeTab === "products" && (
                    <div className="flex flex-col gap-4">
                        {/* Search Bar */}
                        <div className="flex items-center justify-between gap-3 bg-zinc-900/60 border border-zinc-800 p-3.5 rounded-2xl">
                            <div className="relative flex items-center w-full sm:max-w-sm">
                                <FaSearch className="absolute left-3.5 text-zinc-500 text-xs" />
                                <input
                                    type="text"
                                    placeholder="Search products by name or category..."
                                    value={productSearch}
                                    onChange={(e) => setProductSearch(e.target.value)}
                                    className="w-full bg-zinc-800/80 border border-zinc-700 pl-9 pr-3.5 py-1.5 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:border-red-500"
                                />
                            </div>

                            <Link
                                to="/create-products"
                                className="bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-1.5 rounded-xl text-xs transition flex items-center gap-1.5 shrink-0"
                            >
                                <FaPlus /> Add Product
                            </Link>
                        </div>

                        {/* Products Table */}
                        {isLoadingProducts ? (
                            <div className="text-center py-20 text-zinc-400 text-sm">
                                Loading products...
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-400">
                                No products found.
                            </div>
                        ) : (
                            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-zinc-800/60 border-b border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px]">
                                            <tr>
                                                <th className="py-3.5 px-4 font-semibold">Product</th>
                                                <th className="py-3.5 px-4 font-semibold">Category</th>
                                                <th className="py-3.5 px-4 font-semibold">Seller</th>
                                                <th className="py-3.5 px-4 font-semibold">Price</th>
                                                <th className="py-3.5 px-4 font-semibold">Stock</th>
                                                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-zinc-800/80">
                                            {filteredProducts.map((p) => (
                                                <tr key={p._id} className="hover:bg-zinc-800/30 transition">
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-xl bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700/60 flex items-center justify-center">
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
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="py-3 px-4 text-zinc-300">
                                                        {p.category?.name || "General"}
                                                    </td>

                                                    <td className="py-3 px-4 text-zinc-400 text-[11px]">
                                                        {p.seller?.name || "Admin/Store"}
                                                    </td>

                                                    <td className="py-3 px-4 font-bold text-red-400">
                                                        RWF {Number(p.price || 0).toLocaleString()}
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        <span
                                                            className={`font-black ${
                                                                Number(p.stock) <= 0
                                                                    ? "text-red-400"
                                                                    : Number(p.stock) <= 5
                                                                    ? "text-amber-400"
                                                                    : "text-emerald-400"
                                                            }`}
                                                        >
                                                            {p.stock} units
                                                        </span>
                                                    </td>

                                                    <td className="py-3 px-4 text-right">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <button
                                                                onClick={() => {
                                                                    setRestockProduct(p);
                                                                    setRestockAmount(10);
                                                                }}
                                                                className="bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded-lg text-xs font-semibold"
                                                                title="Increase stock"
                                                            >
                                                                + Stock
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenEditProduct(p)}
                                                                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 p-1.5 rounded-lg text-xs"
                                                                title="Edit product"
                                                            >
                                                                <FaEdit />
                                                            </button>
                                                            <button
                                                                onClick={() => setDeleteProductTarget(p)}
                                                                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 p-1.5 rounded-lg text-xs"
                                                                title="Delete product"
                                                            >
                                                                <FaTrash />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* --- TAB 3: CATEGORIES CRUD --- */}
                {activeTab === "categories" && (
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-3 bg-zinc-900/60 border border-zinc-800 p-3.5 rounded-2xl">
                            <div className="relative flex items-center w-full sm:max-w-sm">
                                <FaSearch className="absolute left-3.5 text-zinc-500 text-xs" />
                                <input
                                    type="text"
                                    placeholder="Search categories..."
                                    value={categorySearch}
                                    onChange={(e) => setCategorySearch(e.target.value)}
                                    className="w-full bg-zinc-800/80 border border-zinc-700 pl-9 pr-3.5 py-1.5 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:border-purple-500"
                                />
                            </div>

                            <button
                                onClick={() => {
                                    setCatName("");
                                    setCatDesc("");
                                    setShowCreateCatModal(true);
                                }}
                                className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-1.5 rounded-xl text-xs transition flex items-center gap-1.5 shrink-0"
                            >
                                <FaPlus /> + Create Category
                            </button>
                        </div>

                        {isLoadingCategories ? (
                            <div className="text-center py-20 text-zinc-400 text-sm">
                                Loading categories...
                            </div>
                        ) : filteredCategories.length === 0 ? (
                            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-400">
                                No categories found.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {filteredCategories.map((c) => {
                                    const productCount = products.filter(
                                        (p) => (p.category?._id || p.category) === c._id
                                    ).length;

                                    return (
                                        <div
                                            key={c._id}
                                            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between hover:border-zinc-700 transition shadow-lg"
                                        >
                                            <div>
                                                <div className="flex justify-between items-start gap-2">
                                                    <h3 className="font-bold text-white text-base">{c.name}</h3>
                                                    <span className="text-[10px] bg-purple-500/15 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full font-semibold">
                                                        {productCount} {productCount === 1 ? "Product" : "Products"}
                                                    </span>
                                                </div>
                                                <p className="text-zinc-400 text-xs mt-2 line-clamp-2">
                                                    {c.description || "No description provided for this category."}
                                                </p>
                                            </div>

                                            <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-zinc-800">
                                                <button
                                                    onClick={() => handleOpenEditCategory(c)}
                                                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition"
                                                >
                                                    <FaEdit className="text-[10px]" /> Edit
                                                </button>
                                                <button
                                                    onClick={() => setDeleteCatTarget(c)}
                                                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition"
                                                >
                                                    <FaTrash className="text-[10px]" /> Delete
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* --- MODAL: Transaction Details & Order Management --- */}
            {selectedTxDetail && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-5 pb-3 border-b border-zinc-800">
                            <div>
                                <h3 className="text-base font-bold text-white flex items-center gap-2">
                                    <FaReceipt className="text-red-500" /> Transaction Receipt
                                </h3>
                                <p className="font-mono text-xs text-zinc-400 mt-0.5">
                                    {selectedTxDetail.transactionId || selectedTxDetail._id}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedTxDetail(null)}
                                className="text-zinc-400 hover:text-white"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="flex flex-col gap-4 text-xs">
                            <div className="bg-zinc-950/80 rounded-2xl p-4 border border-zinc-800 flex flex-col gap-2">
                                <div className="flex justify-between">
                                    <span className="text-zinc-500">Customer:</span>
                                    <span className="font-semibold text-white">
                                        {selectedTxDetail.customer?.firstName}{" "}
                                        {selectedTxDetail.customer?.lastName}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-zinc-500">Email:</span>
                                    <span className="text-zinc-300">
                                        {selectedTxDetail.customer?.email || "N/A"}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-zinc-500">Phone:</span>
                                    <span className="text-zinc-300">
                                        {selectedTxDetail.customer?.phone || "N/A"}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-zinc-500">Payment Method:</span>
                                    <span className="font-semibold text-amber-400">
                                        {selectedTxDetail.method}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-zinc-500">Payment Status:</span>
                                    <span className="font-bold text-emerald-400">
                                        {selectedTxDetail.status}
                                    </span>
                                </div>
                                <div className="flex justify-between pt-1 border-t border-zinc-800 text-sm font-bold">
                                    <span>Total Amount:</span>
                                    <span className="text-red-500">
                                        RWF {Number(selectedTxDetail.amount || 0).toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Order Details & Items */}
                            {selectedTxDetail.order && (
                                <div className="flex flex-col gap-2 bg-zinc-800/40 border border-zinc-700/60 rounded-2xl p-4">
                                    <div className="flex justify-between items-center pb-2 border-b border-zinc-700">
                                        <span className="font-bold text-white text-xs">Order Information</span>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-zinc-400 text-[10px]">Status:</span>
                                            <select
                                                value={selectedTxDetail.order.status || "CONFIRMED"}
                                                onChange={(e) =>
                                                    handleChangeOrderStatus(
                                                        selectedTxDetail.order._id,
                                                        e.target.value
                                                    )
                                                }
                                                className="bg-zinc-800 border border-zinc-600 text-white rounded-lg px-2 py-0.5 text-[11px] font-semibold outline-none"
                                            >
                                                <option value="PENDING">PENDING</option>
                                                <option value="CONFIRMED">CONFIRMED</option>
                                                <option value="PROCESSING">PROCESSING</option>
                                                <option value="SHIPPED">SHIPPED</option>
                                                <option value="DELIVERED">DELIVERED</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="text-[11px] text-zinc-400">
                                        <span>Delivery Address: </span>
                                        <span className="text-zinc-200">
                                            {selectedTxDetail.order.deliveryAddress || "N/A"}
                                        </span>
                                    </div>

                                    {/* Items List */}
                                    {selectedTxDetail.order.items?.length > 0 && (
                                        <div className="mt-2 flex flex-col gap-1.5">
                                            <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">
                                                Items ({selectedTxDetail.order.items.length}):
                                            </span>
                                            <div className="flex flex-col gap-1 max-h-36 overflow-y-auto">
                                                {selectedTxDetail.order.items.map((it, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="flex justify-between items-center bg-zinc-900/80 p-2 rounded-xl text-xs"
                                                    >
                                                        <span className="font-medium text-white truncate max-w-[220px]">
                                                            {it.name || it.product?.name || "Product"}
                                                        </span>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-zinc-400">
                                                                x{it.quantity}
                                                            </span>
                                                            <span className="font-bold text-red-400">
                                                                RWF {Number(it.price || 0).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <button
                                onClick={() => setSelectedTxDetail(null)}
                                className="mt-2 py-2.5 rounded-xl font-bold bg-zinc-800 text-zinc-300 hover:text-white transition w-full"
                            >
                                Close Receipt
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL: Restock Product (Admin) --- */}
            {restockProduct && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-800">
                            <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                                <FaBoxes className="text-emerald-400" /> Restock Product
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
                                <p className="font-bold text-white text-sm truncate">{restockProduct.name}</p>
                                <div className="flex justify-between mt-2 pt-2 border-t border-zinc-700 text-[11px]">
                                    <span className="text-zinc-400">Current Stock:</span>
                                    <span className="text-emerald-400 font-bold">{restockProduct.stock} units</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="font-semibold text-zinc-300">Units to add:</label>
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
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-emerald-500 mt-1"
                                />
                            </div>

                            <div className="flex gap-2.5 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setRestockProduct(null)}
                                    className="flex-1 py-2 rounded-xl font-semibold bg-zinc-800 text-zinc-300 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isIncreasingStock}
                                    className="flex-1 py-2 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50"
                                >
                                    {isIncreasingStock ? "Updating..." : `Add +${restockAmount}`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL: Edit Product (Admin) --- */}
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

                        <form onSubmit={handleConfirmEditProduct} className="flex flex-col gap-3.5 text-xs">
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
                                    disabled={isUpdatingProduct}
                                    className="bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2 rounded-xl transition disabled:opacity-50"
                                >
                                    {isUpdatingProduct ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL: Delete Product (Admin) --- */}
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
                                onClick={handleConfirmDeleteProduct}
                                disabled={isDeletingProduct}
                                className="flex-1 py-2 rounded-xl text-xs font-bold bg-red-500 hover:bg-red-600 text-white disabled:opacity-50"
                            >
                                {isDeletingProduct ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL: Create Category (Admin) --- */}
            {showCreateCatModal && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-800">
                            <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                                <FaLayerGroup className="text-purple-400" /> Create New Category
                            </h3>
                            <button
                                onClick={() => setShowCreateCatModal(false)}
                                className="text-zinc-400 hover:text-white"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleCreateCategory} className="flex flex-col gap-3.5 text-xs">
                            <div className="flex flex-col gap-1">
                                <label className="font-semibold text-zinc-300">Category Name</label>
                                <input
                                    type="text"
                                    required
                                    value={catName}
                                    onChange={(e) => setCatName(e.target.value)}
                                    placeholder="e.g. Smart Watches"
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-500"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="font-semibold text-zinc-300">Description (Optional)</label>
                                <textarea
                                    rows="3"
                                    value={catDesc}
                                    onChange={(e) => setCatDesc(e.target.value)}
                                    placeholder="Category details..."
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-500 resize-none"
                                />
                            </div>

                            <div className="flex gap-2.5 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateCatModal(false)}
                                    className="flex-1 py-2 rounded-xl font-semibold bg-zinc-800 text-zinc-300 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isCreatingCat}
                                    className="flex-1 py-2 rounded-xl font-bold bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50"
                                >
                                    {isCreatingCat ? "Creating..." : "Create Category"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL: Edit Category (Admin) --- */}
            {editCatTarget && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-800">
                            <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                                <FaEdit className="text-purple-400" /> Edit Category
                            </h3>
                            <button
                                onClick={() => setEditCatTarget(null)}
                                className="text-zinc-400 hover:text-white"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleConfirmEditCategory} className="flex flex-col gap-3.5 text-xs">
                            <div className="flex flex-col gap-1">
                                <label className="font-semibold text-zinc-300">Category Name</label>
                                <input
                                    type="text"
                                    required
                                    value={catName}
                                    onChange={(e) => setCatName(e.target.value)}
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-500"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="font-semibold text-zinc-300">Description</label>
                                <textarea
                                    rows="3"
                                    value={catDesc}
                                    onChange={(e) => setCatDesc(e.target.value)}
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-500 resize-none"
                                />
                            </div>

                            <div className="flex gap-2.5 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditCatTarget(null)}
                                    className="flex-1 py-2 rounded-xl font-semibold bg-zinc-800 text-zinc-300 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isUpdatingCat}
                                    className="flex-1 py-2 rounded-xl font-bold bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50"
                                >
                                    {isUpdatingCat ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL: Delete Category (Admin) --- */}
            {deleteCatTarget && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center flex flex-col items-center gap-3">
                        <div className="w-12 h-12 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center text-xl">
                            <FaTrash />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-white">Delete Category?</h3>
                            <p className="text-xs text-zinc-400 mt-1">
                                Are you sure you want to delete <span className="text-white font-semibold">"{deleteCatTarget.name}"</span>?
                            </p>
                        </div>
                        <div className="flex gap-2.5 w-full mt-3">
                            <button
                                onClick={() => setDeleteCatTarget(null)}
                                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-zinc-800 text-zinc-300 hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDeleteCategory}
                                disabled={isDeletingCat}
                                className="flex-1 py-2 rounded-xl text-xs font-bold bg-red-500 hover:bg-red-600 text-white disabled:opacity-50"
                            >
                                {isDeletingCat ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
