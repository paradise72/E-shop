import { Link } from "react-router-dom";
import { FaShoppingCart } from "react-icons/fa";

export const Footer = () => {
    const year = new Date().getFullYear();

    return (
        <footer className="px-6 sm:px-10 pt-14 pb-8 border-t text-sm">
            <div className="pointer-events-none absolute -right-20 -top-24 w-80 h-80 rounded-full bg-white/10" aria-hidden="true" />
            <div className="pointer-events-none absolute right-48 -bottom-32 w-64 h-64 rounded-full bg-white/5" aria-hidden="true" />
            <div className="relative max-w-6xl mx-auto grid gap-10 md:grid-cols-[2fr_1fr_1fr_1.4fr]">
                <div>
                    <Link to="/" className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight">
                        <span className="grid place-items-center w-8 h-8 rounded-lg bg-white/20 text-sm">
                            <FaShoppingCart />
                        </span>
                        EasyShop
                    </Link>
                    <p className="mt-3 max-w-xs text-zinc-400 leading-relaxed">
                        A small marketplace for Rwandan sellers and the people who buy from them.
                    </p>
                </div>

                <div>
                    <h3 className="text-white font-semibold mb-3 text-base">Shop</h3>
                    <ul className="space-y-2 text-zinc-400">
                        <li><Link to="/products" className="hover:text-white transition-colors">All products</Link></li>
                        <li><Link to="/cart" className="hover:text-white transition-colors">Your cart</Link></li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-white font-semibold mb-3 text-base">About</h3>
                    <ul className="space-y-2 text-zinc-400">
                        <li><Link to="/about" className="hover:text-white transition-colors">Our story</Link></li>
                        <li><Link to="/register" className="hover:text-white transition-colors">Sell with us</Link></li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-white font-semibold mb-3 text-base">Get in touch</h3>
                    <p className="text-zinc-400">
                        Call or WhatsApp<br />
                        <a href="tel:+250791705733" className="hover:text-white transition-colors">+250 791 705 733</a>
                    </p>
                    <form className="mt-5" onScubmit={(e) => e.preventDefault()}>
                        <label htmlFor="newsletter" className="block text-zinc-400 mb-2">
                            Occasional emails about new stock:
                        </label>
                        <div className="flex gap-2">
                            <input
                                id="newsletter"
                                type="email"
                                placeholder="you@example.com"
                                className="w-full border rounded-md px-3 py-2 outline-none"
                            />
                            <button className="bg-white hover:bg-white/90 text-[#008ecc] font-semibold px-4 rounded-md transition-colors cursor-pointer">
                                Join
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="relative max-w-6xl mx-auto mt-12 pt-6 border-t border-white/20 flex flex-col sm:flex-row justify-between gap-2 text-xs text-zinc-500">
                <p>&copy; {year} EasyShop, Kigali.</p>
                <p>Prices in Rwandan francs (RWF).</p>
            </div>
        </footer>
    );
};
