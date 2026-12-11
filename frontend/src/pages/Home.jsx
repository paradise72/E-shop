import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../components/Card.jsx";
import ProductImage from "../components/ProductImage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useProducts, useMySellerProducts } from "../hooks/useProducts.js";
import { useCategories } from "../hooks/useCategories.js";
import {
    FaStore,
    FaUserShield,
    FaBoxOpen,
    FaPlus,
    FaTags,
    FaShoppingBag,
    FaEye,
    FaArrowRight,
    FaChartLine,
} from "react-icons/fa";

export const Home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    // Toggle for Admin / Seller to preview the customer store
    const [showStorefront, setShowStorefront] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState("ALL");

    // Fetch products & categories
    const { data: productsData, isLoading: isLoadingProducts, error: productsError } = useProducts();
    const { data: sellerData, isLoading: isLoadingSeller } = useMySellerProducts();
    const { data: categoriesData } = useCategories();

    const allProducts = Array.isArray(productsData?.data) ? productsData.data : [];
    const mySellerProducts = Array.isArray(sellerData?.data) ? sellerData.data : [];
    const categories = Array.isArray(categoriesData?.data)
        ? categoriesData.data
        : Array.isArray(categoriesData)
        ? categoriesData
        : [];

    // Filtered products for customer view
    const filteredProducts = useMemo(() => {
        if (selectedCategory === "ALL") return allProducts;
        return allProducts.filter((p) => {
            const catId = p.category?._id || p.category?.id || p.category;
            const catName = p.category?.name || p.category;
            return catId === selectedCategory || catName === selectedCategory;
        });
    }, [allProducts, selectedCategory]);

    // Stats calculations
    const lowStockAll = allProducts.filter((p) => Number(p.stock) <= 5).length;
    const outOfStockAll = allProducts.filter((p) => Number(p.stock) <= 0).length;
    const lowStockSeller = mySellerProducts.filter((p) => Number(p.stock) <= 5).length;

    // ==========================================
    // 1. ADMIN HOME VIEW
    // ==========================================
    if (user?.role === "Admin" && !showStorefront) {
        return (
            <div className="min-h-screen bg-zinc-950 p-6 md:p-10">
                <div className="max-w-6xl mx-auto space-y-8">
                    {/* Top Switcher & Welcome Bar */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-600 text-2xl">
                                <FaUserShield />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-bold uppercase tracking-wider bg-red-100 text-red-600 px-2.5 py-0.5 rounded-full border border-red-200">
                                        Admin Control Center
                                    </span>
                                </div>
                                <h1 className="text-2xl font-black text-zinc-900 mt-1">
                                    Welcome back, {user?.name || "Administrator"}
                                </h1>
                                <p className="text-sm text-zinc-500">
                                    Full platform oversight: catalog, categories, and marketplace activity
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 w-full sm:w-auto">
                            <button
                                onClick={() => setShowStorefront(true)}
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-800 text-xs font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
                            >
                                <FaEye className="text-zinc-600" />
                                <span>Preview Customer Storefront</span>
                            </button>
                            <Link
                                to="/admin"
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
                            >
                                <FaChartLine />
                                <span>Full Admin Dashboard</span>
                            </Link>
                        </div>
                    </div>

                    {/* KPI Quick Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-sm">
                            <p className="text-xs font-semibold text-zinc-500">Catalog Products</p>
                            <h3 className="text-2xl font-black text-zinc-900 mt-1">
                                {allProducts.length}
                            </h3>
                            <Link
                                to="/admin"
                                className="text-xs text-red-600 hover:underline mt-2 inline-block font-medium"
                            >
                                Manage catalog &rarr;
                            </Link>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-sm">
                            <p className="text-xs font-semibold text-zinc-500">Active Categories</p>
                            <h3 className="text-2xl font-black text-zinc-900 mt-1">
                                {categories.length}
                            </h3>
                            <Link
                                to="/create-category"
                                className="text-xs text-red-600 hover:underline mt-2 inline-block font-medium"
                            >
                                + Add category &rarr;
                            </Link>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-sm">
                            <p className="text-xs font-semibold text-zinc-500">Low Stock Items</p>
                            <h3 className="text-2xl font-black text-amber-600 mt-1">
                                {lowStockAll}
                            </h3>
                            <span className="text-[11px] text-zinc-500 mt-2 block">
                                Items needing restock
                            </span>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-sm">
                            <p className="text-xs font-semibold text-zinc-500">Out of Stock</p>
                            <h3 className="text-2xl font-black text-red-600 mt-1">
                                {outOfStockAll}
                            </h3>
                            <span className="text-[11px] text-zinc-500 mt-2 block">
                                Unavailable for order
                            </span>
                        </div>
                    </div>

                    {/* Quick Admin Action Cards */}
                    <div>
                        <h2 className="text-lg font-bold text-zinc-900 mb-4">Quick Actions</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <Link
                                to="/create-products"
                                className="bg-zinc-900 border border-zinc-800 hover:border-red-400 p-6 rounded-2xl shadow-sm transition group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-lg mb-3 transition">
                                    <FaPlus />
                                </div>
                                <h3 className="font-bold text-zinc-900 group-hover:text-red-600 transition">
                                    + Add New Product
                                </h3>
                                <p className="text-xs text-zinc-500 mt-1">
                                    Register a new item with category, pricing, stock, and photos
                                </p>
                            </Link>

                            <Link
                                to="/create-category"
                                className="bg-zinc-900 border border-zinc-800 hover:border-red-400 p-6 rounded-2xl shadow-sm transition group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg mb-3 transition">
                                    <FaTags />
                                </div>
                                <h3 className="font-bold text-zinc-900 group-hover:text-red-600 transition">
                                    Manage Categories
                                </h3>
                                <p className="text-xs text-zinc-500 mt-1">
                                    Create and configure marketplace taxonomy and product categories
                                </p>
                            </Link>

                            <Link
                                to="/admin"
                                className="bg-zinc-900 border border-zinc-800 hover:border-red-400 p-6 rounded-2xl shadow-sm transition group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-lg mb-3 transition">
                                    <FaBoxOpen />
                                </div>
                                <h3 className="font-bold text-zinc-900 group-hover:text-red-600 transition">
                                    Platform Dashboard
                                </h3>
                                <p className="text-xs text-zinc-500 mt-1">
                                    Monitor customer orders, transactions, revenue, and accounts
                                </p>
                            </Link>
                        </div>
                    </div>

                    {/* Recent Products Snapshot */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-lg font-bold text-zinc-900">Recent Catalog Items</h2>
                                <p className="text-xs text-zinc-500">Live products in the system</p>
                            </div>
                            <Link
                                to="/admin"
                                className="text-xs text-red-600 hover:underline font-semibold flex items-center gap-1"
                            >
                                View full table <FaArrowRight className="text-[10px]" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {allProducts.slice(0, 4).map((item) => (
                                <Link
                                    key={item._id}
                                    to={`/products/${item._id}`}
                                    className="border border-zinc-200 rounded-xl p-3 hover:border-zinc-300 transition block bg-zinc-50/50"
                                >
                                    <div className="h-32 rounded-lg overflow-hidden bg-zinc-100 mb-2">
                                        <ProductImage
                                            image={item.image}
                                            name={item.name}
                                            category={item.category?.name || item.category}
                                            className="w-full h-full object-cover"
                                            fallbackClassName="w-full h-full"
                                        />
                                    </div>
                                    <h4 className="font-bold text-sm text-zinc-900 truncate">{item.name}</h4>
                                    <div className="flex justify-between items-center mt-2 text-xs">
                                        <span className="font-bold text-red-600">
                                            RWF {Number(item.price || 0).toLocaleString()}
                                        </span>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                Number(item.stock) <= 0
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-emerald-100 text-emerald-700"
                                            }`}
                                        >
                                            Stock: {item.stock}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ==========================================
    // 2. SELLER HOME VIEW
    // ==========================================
    if (user?.role === "Seller" && !showStorefront) {
        return (
            <div className="min-h-screen bg-zinc-950 p-6 md:p-10">
                <div className="max-w-6xl mx-auto space-y-8">
                    {/* Seller Banner */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 text-2xl">
                                <FaStore />
                            </div>
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200">
                                    Merchant Seller Center
                                </span>
                                <h1 className="text-2xl font-black text-zinc-900 mt-1">
                                    Welcome, {user?.name || "Seller"}
                                </h1>
                                <p className="text-sm text-zinc-500">
                                    Manage your catalog, restock inventory, and grow your sales
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 w-full sm:w-auto">
                            <button
                                onClick={() => setShowStorefront(true)}
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-800 text-xs font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
                            >
                                <FaEye className="text-zinc-600" />
                                <span>Browse as Customer</span>
                            </button>
                            <Link
                                to="/create-products"
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
                            >
                                <FaPlus />
                                <span>+ Add Product</span>
                            </Link>
                        </div>
                    </div>

                    {/* Seller KPI Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-sm">
                            <p className="text-xs font-semibold text-zinc-500">My Products</p>
                            <h3 className="text-2xl font-black text-zinc-900 mt-1">
                                {mySellerProducts.length}
                            </h3>
                            <Link
                                to="/seller"
                                className="text-xs text-blue-600 hover:underline mt-2 inline-block font-medium"
                            >
                                View inventory &rarr;
                            </Link>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-sm">
                            <p className="text-xs font-semibold text-zinc-500">Low Stock Items</p>
                            <h3 className="text-2xl font-black text-amber-600 mt-1">
                                {lowStockSeller}
                            </h3>
                            <span className="text-[11px] text-zinc-500 mt-2 block">
                                Needs your attention
                            </span>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-sm">
                            <p className="text-xs font-semibold text-zinc-500">Active Categories</p>
                            <h3 className="text-2xl font-black text-zinc-900 mt-1">
                                {categories.length}
                            </h3>
                            <span className="text-[11px] text-zinc-500 mt-2 block">
                                Ready for listing
                            </span>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-sm">
                            <p className="text-xs font-semibold text-zinc-500">Quick Portal</p>
                            <Link
                                to="/seller"
                                className="text-xs font-bold text-red-600 hover:underline mt-3 block"
                            >
                                Open Seller Dashboard &rarr;
                            </Link>
                        </div>
                    </div>

                    {/* Seller Quick Action Cards */}
                    <div>
                        <h2 className="text-lg font-bold text-zinc-900 mb-4">Merchant Tools</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <Link
                                to="/create-products"
                                className="bg-zinc-900 border border-zinc-800 hover:border-red-400 p-6 rounded-2xl shadow-sm transition group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-lg mb-3 transition">
                                    <FaPlus />
                                </div>
                                <h3 className="font-bold text-zinc-900 group-hover:text-red-600 transition">
                                    + Add New Product
                                </h3>
                                <p className="text-xs text-zinc-500 mt-1">
                                    List new inventory items in seconds with image, price & category
                                </p>
                            </Link>

                            <Link
                                to="/seller"
                                className="bg-zinc-900 border border-zinc-800 hover:border-red-400 p-6 rounded-2xl shadow-sm transition group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg mb-3 transition">
                                    <FaBoxOpen />
                                </div>
                                <h3 className="font-bold text-zinc-900 group-hover:text-red-600 transition">
                                    Manage Stock & Inventory
                                </h3>
                                <p className="text-xs text-zinc-500 mt-1">
                                    Restock quantities, update prices, or mark items available
                                </p>
                            </Link>

                            <Link
                                to="/products"
                                className="bg-zinc-900 border border-zinc-800 hover:border-red-400 p-6 rounded-2xl shadow-sm transition group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg mb-3 transition">
                                    <FaShoppingBag />
                                </div>
                                <h3 className="font-bold text-zinc-900 group-hover:text-red-600 transition">
                                    Marketplace Catalog
                                </h3>
                                <p className="text-xs text-zinc-500 mt-1">
                                    Explore all products sold on the marketplace to benchmark
                                </p>
                            </Link>
                        </div>
                    </div>

                    {/* Seller Products Snapshot */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-lg font-bold text-zinc-900">My Listed Items</h2>
                                <p className="text-xs text-zinc-500">Products managed under your seller account</p>
                            </div>
                            <Link
                                to="/seller"
                                className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"
                            >
                                Open inventory manager <FaArrowRight className="text-[10px]" />
                            </Link>
                        </div>

                        {mySellerProducts.length === 0 ? (
                            <div className="text-center py-12 bg-zinc-50 rounded-xl border border-dashed border-zinc-300">
                                <FaStore className="text-4xl text-zinc-400 mx-auto mb-2" />
                                <h3 className="font-bold text-zinc-800">You haven't listed any products yet</h3>
                                <p className="text-xs text-zinc-500 mt-1 mb-4">
                                    Start selling by adding your first product to the catalog
                                </p>
                                <Link
                                    to="/create-products"
                                    className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition inline-flex items-center gap-1"
                                >
                                    <FaPlus /> + Add My First Product
                                </Link>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {mySellerProducts.slice(0, 4).map((item) => (
                                    <Link
                                        key={item._id}
                                        to={`/products/${item._id}`}
                                        className="border border-zinc-200 rounded-xl p-3 hover:border-zinc-300 transition block bg-zinc-50/50"
                                    >
                                        <div className="h-32 rounded-lg overflow-hidden bg-zinc-100 mb-2">
                                            <ProductImage
                                                image={item.image}
                                                name={item.name}
                                                category={item.category?.name || item.category}
                                                className="w-full h-full object-cover"
                                                fallbackClassName="w-full h-full"
                                            />
                                        </div>
                                        <h4 className="font-bold text-sm text-zinc-900 truncate">{item.name}</h4>
                                        <div className="flex justify-between items-center mt-2 text-xs">
                                            <span className="font-bold text-red-600">
                                                RWF {Number(item.price || 0).toLocaleString()}
                                            </span>
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                    Number(item.stock) <= 0
                                                        ? "bg-red-100 text-red-700"
                                                        : Number(item.stock) <= 5
                                                        ? "bg-amber-100 text-amber-700"
                                                        : "bg-emerald-100 text-emerald-700"
                                                }`}
                                            >
                                                Stock: {item.stock}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // ==========================================
    // 3. CUSTOMER / GUEST STOREFRONT VIEW
    // ==========================================
    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-900">
            {/* Storefront Preview Alert Bar (if Admin or Seller is previewing) */}
            {showStorefront && user && (
                <div className="bg-amber-500 text-zinc-900 px-4 py-2.5 flex items-center justify-between text-xs font-semibold shadow-xs sticky top-[61px] z-30">
                    <div className="flex items-center gap-2">
                        <FaEye />
                        <span>
                            Previewing Customer Storefront as <strong>{user.role}</strong> ({user.name})
                        </span>
                    </div>
                    <button
                        onClick={() => setShowStorefront(false)}
                        className="bg-zinc-900 text-white px-3 py-1 rounded-lg text-xs hover:bg-zinc-800 transition cursor-pointer"
                    >
                        Return to {user.role} Hub &rarr;
                    </button>
                </div>
            )}

            {/* Promo banner */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
                <div className="promo-banner relative overflow-hidden rounded-2xl bg-[#212844] px-6 sm:px-10 py-10 md:py-12 grid gap-8 md:grid-cols-[1.3fr_1fr] items-center">
                    <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#008ecc]/25" aria-hidden="true" />
                    <div className="absolute right-40 -bottom-28 w-56 h-56 rounded-full bg-[#008ecc]/15" aria-hidden="true" />

                    <div className="relative">
                        <p className="text-sm font-medium opacity-90">Best deals from local sellers</p>
                        <h1 className="mt-2 text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
                            SHOP SMART.
                            <br />
                            <span className="promo-accent">PAY LESS.</span>
                        </h1>
                        <p className="mt-4 max-w-md text-sm md:text-base opacity-90 leading-relaxed">
                            Phones, groceries, clothes and building supplies &mdash; priced in francs and
                            delivered to your door anywhere in Rwanda.
                        </p>
                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <Link
                                to="/products"
                                className="bg-[#008ecc] hover:bg-[#0080b8] font-semibold px-6 py-3 rounded-lg transition-colors"
                            >
                                Shop now
                            </Link>
                            <Link
                                to={user ? "/cart" : "/register"}
                                className="font-semibold px-6 py-3 rounded-lg border border-white/30 hover:bg-white/10 transition-colors"
                            >
                                {user ? "View cart" : "Create account"}
                            </Link>
                        </div>
                    </div>

                    {allProducts[0] && (
                        <Link
                            to={`/products/${allProducts[0]._id}`}
                            className="relative hidden md:block justify-self-end w-full max-w-xs"
                        >
                            <div className="rounded-2xl overflow-hidden bg-white shadow-lg">
                                <ProductImage
                                    image={allProducts[0].image}
                                    alt={allProducts[0].name}
                                    name={allProducts[0].name}
                                    category={allProducts[0].category?.name}
                                    className="aspect-square w-full object-cover"
                                    fallbackClassName="aspect-square w-full"
                                />
                            </div>
                            <div className="absolute -bottom-3 -left-4 rounded-lg bg-[#008ecc] px-4 py-2 shadow-lg">
                                <p className="text-[11px] opacity-90">{allProducts[0].name}</p>
                                <p className="text-sm font-bold">
                                    RWF {Number(allProducts[0].price || 0).toLocaleString()}
                                </p>
                            </div>
                        </Link>
                    )}
                </div>
            </section>

            {/* Categories */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-12 mb-10">
                <div className="flex items-end justify-between border-b border-zinc-200 mb-6">
                    <h2 className="text-lg md:text-xl font-bold pb-3 -mb-px border-b-2 border-red-500">
                        Shop from top <span className="text-red-500">categories</span>
                    </h2>
                    <span className="pb-3 text-sm text-zinc-500">{categories.length} categories</span>
                </div>

                <div className="flex gap-5 sm:gap-7 overflow-x-auto pb-2">
                    {[{ id: "ALL", name: "Everything" }, ...categories.map((c) => ({ id: c._id || c.id, name: c.name }))].map(
                        (cat) => {
                            const isSelected = selectedCategory === cat.id || selectedCategory === cat.name;
                            const sample =
                                cat.id === "ALL"
                                    ? null
                                    : allProducts.find((p) => {
                                          const pid = p.category?._id || p.category?.id || p.category;
                                          return pid === cat.id || p.category?.name === cat.name;
                                      });
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className="shrink-0 w-20 flex flex-col items-center gap-2 cursor-pointer group"
                                >
                                    <span
                                        className={`w-20 h-20 rounded-full overflow-hidden grid place-items-center bg-zinc-100 border-2 transition-colors ${
                                            isSelected ? "border-red-500" : "border-transparent group-hover:border-red-200"
                                        }`}
                                    >
                                        {sample ? (
                                            <ProductImage
                                                image={sample.image}
                                                alt=""
                                                name={sample.name}
                                                category={cat.name}
                                                className="w-full h-full object-cover"
                                                fallbackClassName="w-full h-full"
                                            />
                                        ) : (
                                            <FaBoxOpen className="text-2xl text-red-500" />
                                        )}
                                    </span>
                                    <span
                                        className={`text-xs text-center leading-tight ${
                                            isSelected ? "text-red-600 font-semibold" : "text-zinc-600"
                                        }`}
                                    >
                                        {cat.name}
                                    </span>
                                </button>
                            );
                        }
                    )}
                </div>
            </section>

            {/* Products Grid */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
                <div className="flex items-end justify-between border-b border-zinc-200 mb-6">
                    <h2 className="text-lg md:text-xl font-bold pb-3 -mb-px border-b-2 border-red-500">
                        Grab the best deal on{" "}
                        <span className="text-red-500">
                            {selectedCategory === "ALL"
                                ? "everything"
                                : categories.find((c) => (c._id || c.id) === selectedCategory)?.name || "this category"}
                        </span>
                    </h2>

                    <Link
                        to="/products"
                        className="pb-3 text-sm font-medium text-zinc-600 hover:text-red-600 flex items-center gap-1.5"
                    >
                        View all <FaArrowRight className="text-[10px] text-red-500" />
                    </Link>
                </div>

                {isLoadingProducts && (
                    <div className="text-center py-16">
                        <div className="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                        <p className="text-zinc-500 text-sm">Loading&hellip;</p>
                    </div>
                )}

                {productsError && (
                    <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl text-center">
                        {productsError.message || "Failed to load products"}
                    </div>
                )}

                {!isLoadingProducts && filteredProducts.length === 0 && (
                    <div className="py-16 text-center">
                        <p className="text-zinc-600">Nothing in this category yet.</p>
                        <button
                            onClick={() => setSelectedCategory("ALL")}
                            className="mt-3 text-sm font-medium text-red-600 hover:underline underline-offset-4 cursor-pointer"
                        >
                            Show everything instead
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {filteredProducts.map((item) => (
                        <Link key={item._id} to={`/products/${item._id}`} className="block">
                            <Card product={item} />
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Home;