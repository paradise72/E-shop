import { useState } from "react";
import { NavLink, useNavigate, Link } from "react-router-dom";
import { FaSearch, FaShoppingCart, FaUser, FaSun, FaMoon, FaBars, FaTimes, FaPhoneAlt, FaTruck } from "react-icons/fa";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import Button from "./Button.jsx";
import toast from "react-hot-toast";

const Navbar = () => {
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        toast.success("Logged out successfully");
        navigate("/login");
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        if (trimmed) {
            navigate(`/products?search=${encodeURIComponent(trimmed)}`);
        } else {
            navigate("/products");
        }
    };

    return (
        <>
        <div className="hidden sm:flex items-center justify-between bg-zinc-100 border-b border-zinc-200 px-5 lg:px-8 py-1.5 text-xs text-zinc-500">
            <span>Welcome to EasyShop &mdash; shop from local sellers across Rwanda</span>
            <div className="flex items-center gap-5">
                <span className="flex items-center gap-1.5">
                    <FaTruck className="text-red-500" /> Delivery countrywide
                </span>
                <a href="tel:+250791705733" className="flex items-center gap-1.5 hover:text-red-500 transition-colors">
                    <FaPhoneAlt className="text-red-500 text-[10px]" /> +250 791 705 733
                </a>
            </div>
        </div>
        <nav className="flex flex-wrap justify-between items-center gap-x-4 gap-y-3 bg-white border-b border-zinc-200 px-3 py-3 sm:px-5 lg:px-8 shadow-xs sticky top-0 z-40">
            <div className="flex items-center gap-3 xl:gap-6">
                <Link to="/" aria-label="EasyShop home">
                    <h2 className="flex items-center gap-2 text-2xl leading-none font-extrabold tracking-tight text-red-500">
                        <span className="grid place-items-center w-8 h-8 rounded-lg bg-red-500 text-white text-sm">
                            <FaShoppingCart />
                        </span>
                        <span className="text-red-500">EasyShop</span>
                    </h2>
                </Link>
                <ul className="hidden lg:flex gap-3 xl:gap-4 text-sm font-medium text-zinc-600">
                    <li className="hover:text-red-500 transition">
                        <NavLink to="/" className={({ isActive }) => (isActive ? "text-red-500 font-bold" : "")}>
                            Home
                        </NavLink>
                    </li>
                    <li className="hover:text-red-500 transition">
                        <NavLink to="/about" className={({ isActive }) => (isActive ? "text-red-500 font-bold" : "")}>
                            About us
                        </NavLink>
                    </li>
                    <li className="hover:text-red-500 transition">
                        <NavLink to="/products" className={({ isActive }) => (isActive ? "text-red-500 font-bold" : "")}>
                            Products
                        </NavLink>
                    </li>

                    {user && (user.role === "Seller" || user.role === "Admin") && (
                        <li className="hidden 2xl:list-item hover:text-red-500 transition">
                            <NavLink
                                to="/seller"
                                className={({ isActive }) =>
                                    `text-purple-600 font-semibold flex items-center gap-1 ${
                                        isActive ? "text-purple-500 font-bold underline" : ""
                                    }`
                                }
                            >
                                Seller Portal
                            </NavLink>
                        </li>
                    )}

                    {user && user.role === "Admin" && (
                        <li className="hidden 2xl:list-item hover:text-red-500 transition">
                            <NavLink
                                to="/admin"
                                className={({ isActive }) =>
                                    `text-purple-500 font-semibold flex items-center gap-1 ${
                                        isActive ? "text-purple-400 font-bold underline" : ""
                                    }`
                                }
                            >
                                Admin Panel
                            </NavLink>
                        </li>
                    )}

                    {user && (user.role === "Seller" || user.role === "Admin") && (
                        <li className="hidden 2xl:list-item hover:text-red-500 transition">
                            <NavLink
                                to="/create-products"
                                className={({ isActive }) =>
                                    `text-red-600 font-semibold flex items-center gap-1 ${
                                        isActive ? "underline" : ""
                                    }`
                                }
                            >
                                + New Product
                            </NavLink>
                        </li>
                    )}
                </ul>
            </div>

            <form onSubmit={handleSearchSubmit} className="relative order-last flex items-center w-full basis-full lg:order-none lg:basis-auto lg:max-w-72 lg:flex-1 xl:max-w-md xl:mx-1">
                <button
                    type="submit"
                    aria-label="Search"
                    className="absolute left-3 text-zinc-400 hover:text-red-500 transition cursor-pointer"
                >
                    <FaSearch className="text-xs" />
                </button>
                <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for phones, food, clothes..."
                    className="w-full text-xs sm:text-sm bg-zinc-100 border border-zinc-200 pl-9 pr-3 py-2.5 rounded-lg outline-none text-zinc-900 placeholder-zinc-400 focus:border-red-500 focus:bg-white transition"
                />
            </form>

            <div className="flex items-center gap-1.5 sm:gap-3">
                <button
                    type="button"
                    onClick={() => setIsMenuOpen((open) => !open)}
                    className="lg:hidden p-2 rounded-full text-zinc-700 hover:text-red-500 transition cursor-pointer"
                    aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={isMenuOpen}
                    aria-controls="mobile-navigation"
                >
                    {isMenuOpen ? <FaTimes /> : <FaBars />}
                </button>
                {/* Theme Mode Toggle Button */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    className="p-2 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition cursor-pointer flex items-center justify-center shadow-xs"
                    title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    aria-label="Toggle theme mode"
                >
                    {theme === "dark" ? (
                        <FaSun className="text-amber-400 text-base" />
                    ) : (
                        <FaMoon className="text-zinc-700 text-base" />
                    )}
                </button>

                <Link
                    to="/cart"
                    className="relative p-2 text-zinc-700 hover:text-red-500 transition"
                    title="View Cart"
                >
                    <FaShoppingCart className="text-lg" />
                    {cartCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                            {cartCount}
                        </span>
                    )}
                </Link>

                {user ? (
                    <div className="flex items-center gap-2">
                        <Link
                            to="/profile"
                            className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-xs font-semibold text-zinc-800 transition"
                            title="My Profile"
                        >
                            <FaUser className="text-zinc-500 text-xs" />
                            <span className="hidden sm:inline max-w-28 truncate">{user.name}</span>
                        </Link>
                        <Button buttonText="Logout" onClick={handleLogout} />
                    </div>
                ) : (
                    <Link to="/login">
                        <Button buttonText="Login" />
                    </Link>
                )}
            </div>
            <ul
                id="mobile-navigation"
                className={`${isMenuOpen ? "flex" : "hidden"} order-last basis-full flex-col gap-1 border-t border-zinc-200 pt-2 text-sm font-medium text-zinc-600 lg:hidden`}
            >
                <li><NavLink onClick={() => setIsMenuOpen(false)} to="/" className={({ isActive }) => `block rounded-lg px-3 py-2 hover:bg-zinc-100 ${isActive ? "text-red-500 font-bold" : ""}`}>Home</NavLink></li>
                <li><NavLink onClick={() => setIsMenuOpen(false)} to="/about" className={({ isActive }) => `block rounded-lg px-3 py-2 hover:bg-zinc-100 ${isActive ? "text-red-500 font-bold" : ""}`}>About us</NavLink></li>
                <li><NavLink onClick={() => setIsMenuOpen(false)} to="/products" className={({ isActive }) => `block rounded-lg px-3 py-2 hover:bg-zinc-100 ${isActive ? "text-red-500 font-bold" : ""}`}>Products</NavLink></li>
                {user && (user.role === "Seller" || user.role === "Admin") && (
                    <>
                        <li><NavLink onClick={() => setIsMenuOpen(false)} to="/seller" className="block rounded-lg px-3 py-2 hover:bg-zinc-100 text-purple-600 font-semibold">Seller Portal</NavLink></li>
                        <li><NavLink onClick={() => setIsMenuOpen(false)} to="/create-products" className="block rounded-lg px-3 py-2 hover:bg-zinc-100 text-red-600 font-semibold">+ New Product</NavLink></li>
                    </>
                )}
                {user?.role === "Admin" && (
                    <li><NavLink onClick={() => setIsMenuOpen(false)} to="/admin" className="block rounded-lg px-3 py-2 hover:bg-zinc-100 text-purple-500 font-semibold">Admin Panel</NavLink></li>
                )}
            </ul>
        </nav>
        </>
    );
};

export default Navbar;
