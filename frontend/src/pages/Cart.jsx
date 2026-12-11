import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCheckout } from "../hooks/useTransactions.js";
import {
    FaTrash,
    FaPlus,
    FaMinus,
    FaShoppingBag,
    FaArrowLeft,
    FaCheckCircle,
    FaTimes,
    FaCreditCard,
    FaMobileAlt,
    FaUniversity,
    FaShieldAlt,
} from "react-icons/fa";
import Button from "../components/Button.jsx";
import toast from "react-hot-toast";
import ProductImage from "../components/ProductImage.jsx";

export const Cart = () => {
    const { cartItems, cartCount, cartTotal, addToCart, decreaseQuantity, removeFromCart, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { mutate: performCheckout, isPending: isCheckingOut } = useCheckout();

    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [deliveryAddress, setDeliveryAddress] = useState("Kigali, Rwanda");
    const [phone, setPhone] = useState("+250788123456");
    const [paymentMethod, setPaymentMethod] = useState("MOMO");
    const [completedTransaction, setCompletedTransaction] = useState(null);

    const transactionRef =
        completedTransaction?.payment?.transactionId ||
        completedTransaction?.transactionId ||
        `TXN-${completedTransaction?._id || "checkout"}`;

    const handleOpenCheckout = () => {
        if (!user) {
            toast.error("Please login to complete your transaction");
            navigate("/login");
            return;
        }

        if (cartItems.length === 0) {
            toast.error("Your cart is empty");
            return;
        }

        // Check if any item exceeds stock
        for (const item of cartItems) {
            if (item.stock !== undefined && item.quantity > item.stock) {
                toast.error(`"${item.name}" exceeds available stock (${item.stock} left). Please adjust quantity.`);
                return;
            }
        }

        setShowCheckoutModal(true);
    };

    const handleConfirmOrder = (e) => {
        e.preventDefault();

        if (!deliveryAddress.trim()) {
            toast.error("Delivery address is required");
            return;
        }

        const itemsPayload = cartItems.map((item) => ({
            productId: item._id || item.id,
            quantity: item.quantity,
            name: item.name,
            price: item.price,
        }));

        performCheckout(
            {
                deliveryAddress: deliveryAddress.trim(),
                phone: phone.trim(),
                paymentMethod,
                items: itemsPayload,
            },
            {
                onSuccess: (res) => {
                    const orderData = res.data?.order || res.order;
                    const paymentData = res.data?.payment || res.payment;

                    setCompletedTransaction({
                        order: orderData,
                        payment: paymentData,
                        items: cartItems,
                        total: cartTotal,
                    });

                    clearCart();
                    setShowCheckoutModal(false);
                    toast.success("Transaction completed & order placed successfully!");
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to complete transaction");
                },
            }
        );
    };

    if (completedTransaction) {
        return (
            <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6">
                <div className="bg-zinc-900 border border-emerald-500/40 rounded-3xl p-8 sm:p-10 max-w-lg w-full text-center flex flex-col items-center gap-5 shadow-2xl relative overflow-hidden">
                    <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center justify-center text-4xl shadow-lg shadow-emerald-500/10">
                        <FaCheckCircle />
                    </div>

                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                            Transaction Successful
                        </span>
                        <h2 className="text-2xl font-black mt-3">Order Confirmed!</h2>
                        <p className="text-zinc-400 text-xs mt-1">
                            Your payment has been processed and your order is in progress.
                        </p>
                    </div>

                    <div className="w-full bg-zinc-950/80 border border-zinc-800 rounded-2xl p-4 text-left flex flex-col gap-2.5 text-xs">
                        <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                            <span className="text-zinc-500">Transaction ID</span>
                            <span className="font-mono text-zinc-300 font-semibold truncate max-w-[200px]">
                                {transactionRef}
                            </span>
                        </div>
                        <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                            <span className="text-zinc-500">Payment Method</span>
                            <span className="text-white font-semibold">
                                {completedTransaction.payment?.method || paymentMethod}
                            </span>
                        </div>
                        <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                            <span className="text-zinc-500">Delivery Address</span>
                            <span className="text-zinc-300 font-medium">
                                {deliveryAddress}
                            </span>
                        </div>
                        <div className="flex justify-between items-center pt-1 font-bold text-sm">
                            <span>Total Paid</span>
                            <span className="text-red-500">
                                RWF {Number(completedTransaction.total || 0).toLocaleString()}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
                        <Link
                            to="/profile"
                            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition text-center"
                        >
                            View in Profile
                        </Link>
                        <Link
                            to="/products"
                            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition text-center"
                        >
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 max-w-md w-full text-center flex flex-col items-center gap-4 shadow-xl">
                    <div className="w-20 h-20 bg-zinc-800/80 rounded-full flex items-center justify-center text-red-500 text-3xl">
                        <FaShoppingBag />
                    </div>
                    <h2 className="text-2xl font-bold">Your Cart is Empty</h2>
                    <p className="text-zinc-400 text-sm">
                        Looks like you haven't added anything to your cart yet.
                    </p>
                    <Link
                        to="/products"
                        className="mt-2 bg-red-500 hover:bg-red-600 font-medium text-white rounded-xl px-6 py-2.5 transition text-sm flex items-center gap-2"
                    >
                        <FaArrowLeft className="text-xs" /> Start Shopping
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-white p-6 md:p-12">
            <div className="max-w-5xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">Shopping Cart</h1>
                        <p className="text-zinc-400 text-sm mt-1">
                            {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            clearCart();
                            toast.success("Cart cleared");
                        }}
                        className="text-xs text-zinc-400 hover:text-red-400 transition underline cursor-pointer"
                    >
                        Clear cart
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 flex flex-col gap-4">
                        {cartItems.map((item) => {
                            const itemId = item._id || item.id;
                            const itemPrice = Number(item.price) || 0;
                            const lineTotal = itemPrice * item.quantity;
                            const availableStock = Number(item.stock !== undefined ? item.stock : 9999);
                            const isAtStockLimit = item.quantity >= availableStock;

                            return (
                                <div
                                    key={itemId}
                                    className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 transition hover:border-zinc-700"
                                >
                                    <div className="flex items-center gap-4 w-full sm:w-auto">
                                        <div className="w-20 h-20 bg-zinc-800 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                                            <ProductImage
                                                image={item.image}
                                                alt={item.name}
                                                name={item.name}
                                                category={item.category?.name || item.category}
                                                className="w-full h-full object-cover"
                                                fallbackClassName="w-full h-full"
                                            />
                                        </div>

                                        <div>
                                            <Link
                                                to={`/products/${itemId}`}
                                                className="font-bold text-white hover:text-red-400 transition"
                                            >
                                                {item.name}
                                            </Link>
                                            <p className="text-zinc-400 text-sm mt-0.5">
                                                RWF {itemPrice.toLocaleString()} each
                                            </p>
                                            {/* Stock badge */}
                                            <div className="flex items-center gap-2 mt-1">
                                                <span
                                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                                        availableStock <= 0
                                                            ? "bg-red-500/20 text-red-300 border-red-500/30"
                                                            : availableStock <= 5
                                                            ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                                            : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                                    }`}
                                                >
                                                    Stock: {availableStock} available
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between w-full sm:w-auto sm:gap-6">
                                        <div className="flex items-center bg-zinc-800 rounded-xl border border-zinc-700">
                                            <button
                                                onClick={() => decreaseQuantity(itemId)}
                                                className="px-3 py-1.5 text-zinc-300 hover:text-white transition"
                                                title="Decrease quantity"
                                            >
                                                <FaMinus className="text-xs" />
                                            </button>
                                            <span className="px-3 py-1 text-sm font-semibold text-white">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => {
                                                    if (isAtStockLimit) {
                                                        toast.error(`Only ${availableStock} units in stock!`);
                                                        return;
                                                    }
                                                    addToCart(item);
                                                }}
                                                disabled={isAtStockLimit}
                                                className="px-3 py-1.5 text-zinc-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                                                title={isAtStockLimit ? "Maximum stock reached" : "Increase quantity"}
                                            >
                                                <FaPlus className="text-xs" />
                                            </button>
                                        </div>

                                        <p className="font-bold text-red-400 text-base min-w-[90px] text-right">
                                            RWF {lineTotal.toLocaleString()}
                                        </p>

                                        <button
                                            onClick={() => {
                                                removeFromCart(itemId);
                                                toast.success(`${item.name} removed from cart`);
                                            }}
                                            className="text-zinc-500 hover:text-red-500 p-2 transition cursor-pointer"
                                            title="Remove item"
                                        >
                                            <FaTrash className="text-sm" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="lg:col-span-1">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-5 sticky top-20 shadow-xl">
                            <h2 className="text-lg font-bold">Order Summary</h2>

                            <div className="flex flex-col gap-3 text-sm text-zinc-400 border-b border-zinc-800 pb-5">
                                <div className="flex justify-between">
                                    <span>Total Items</span>
                                    <span className="text-white font-medium">{cartCount}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span className="text-white font-medium">RWF {cartTotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Shipping</span>
                                    <span className="text-emerald-400 font-medium">Free Delivery</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center text-lg font-bold">
                                <span>Total Amount</span>
                                <span className="text-red-500">RWF {cartTotal.toLocaleString()}</span>
                            </div>

                            <div className="mt-2">
                                <Button
                                    buttonText="Make Transaction & Order"
                                    onClick={handleOpenCheckout}
                                />
                            </div>

                            <div className="flex items-center gap-2 justify-center text-[11px] text-zinc-500">
                                <FaShieldAlt className="text-emerald-500" />
                                <span>Safe & Secure Instant Checkout</span>
                            </div>

                            <Link
                                to="/products"
                                className="text-center text-xs text-zinc-500 hover:text-zinc-300 transition"
                            >
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Checkout Modal */}
            {showCheckoutModal && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl">
                        <div className="flex justify-between items-center mb-5 pb-3 border-b border-zinc-800">
                            <div>
                                <h2 className="text-lg font-bold text-white">Complete Transaction</h2>
                                <p className="text-xs text-zinc-400 mt-0.5">Provide delivery details and choose payment method</p>
                            </div>
                            <button
                                onClick={() => setShowCheckoutModal(false)}
                                className="text-zinc-400 hover:text-white"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleConfirmOrder} className="flex flex-col gap-4 text-xs">
                            <div className="flex flex-col gap-1.5">
                                <label className="font-semibold text-zinc-300">
                                    Delivery Address <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={deliveryAddress}
                                    onChange={(e) => setDeliveryAddress(e.target.value)}
                                    placeholder="e.g. KN 4 Ave, Kigali, Rwanda"
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-red-500"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="font-semibold text-zinc-300">
                                    Contact Phone <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="tel"
                                    required
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+250 788 000 000"
                                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-red-500"
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="font-semibold text-zinc-300">
                                    Select Payment Method
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod("MOMO")}
                                        className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition ${
                                            paymentMethod === "MOMO"
                                                ? "bg-red-500/15 border-red-500 text-white font-bold"
                                                : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white"
                                        }`}
                                    >
                                        <FaMobileAlt className="text-base text-amber-400" />
                                        <span>Mobile Money</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod("CARD")}
                                        className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition ${
                                            paymentMethod === "CARD"
                                                ? "bg-red-500/15 border-red-500 text-white font-bold"
                                                : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white"
                                        }`}
                                    >
                                        <FaCreditCard className="text-base text-blue-400" />
                                        <span>Credit Card</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod("BANK_TRANSFER")}
                                        className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition ${
                                            paymentMethod === "BANK_TRANSFER"
                                                ? "bg-red-500/15 border-red-500 text-white font-bold"
                                                : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white"
                                        }`}
                                    >
                                        <FaUniversity className="text-base text-emerald-400" />
                                        <span>Bank Transfer</span>
                                    </button>
                                </div>
                            </div>

                            <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3 flex justify-between items-center text-sm font-bold mt-1">
                                <span>Total to Pay:</span>
                                <span className="text-red-500">RWF {cartTotal.toLocaleString()}</span>
                            </div>

                            <div className="flex gap-3 mt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowCheckoutModal(false)}
                                    className="flex-1 py-2.5 rounded-xl font-semibold bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isCheckingOut}
                                    className="flex-1 py-2.5 rounded-xl font-bold bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white transition flex items-center justify-center gap-2"
                                >
                                    {isCheckingOut ? "Processing..." : `Pay RWF ${cartTotal.toLocaleString()}`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;
