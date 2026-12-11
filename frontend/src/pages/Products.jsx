import Card from "../components/Card.jsx";
import { Link, useSearchParams } from "react-router-dom";
import { useProducts } from "../hooks/useProducts.js";
import { FaTimes } from "react-icons/fa";

export const Products = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const searchTerm = searchParams.get("search") || "";

    const { data, isLoading, isError, error } = useProducts();
    const allProducts = data?.data ?? [];

    const filteredProducts = searchTerm
        ? allProducts.filter((product) => {
              const nameMatch = product.name?.toLowerCase().includes(searchTerm.toLowerCase());
              const descMatch = product.description?.toLowerCase().includes(searchTerm.toLowerCase());
              return nameMatch || descMatch;
          })
        : allProducts;

    if (isLoading) {
        return (
            <div className="bg-zinc-950 min-h-screen text-zinc-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-zinc-500 text-sm">Loading products...</p>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="bg-zinc-950 min-h-screen text-zinc-900 flex items-center justify-center">
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl text-center">
                    <p>{error.message || "Failed to load products"}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-zinc-950 min-h-screen text-zinc-900 px-4 sm:px-6 py-10">
            <div className="max-w-6xl mx-auto">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-zinc-200 pb-4">
                <div>
                    <h1 className="text-zinc-900 font-semibold text-3xl md:text-4xl">
                        {searchTerm ? <>Results for &ldquo;{searchTerm}&rdquo;</> : "All products"}
                    </h1>
                    <p className="mt-1 text-sm text-zinc-500">
                        {filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"}
                    </p>
                </div>
                {searchTerm && (
                    <button
                        onClick={() => setSearchParams({})}
                        className="text-sm text-zinc-600 hover:text-red-600 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                        <FaTimes className="text-xs" /> Clear search
                    </button>
                )}
            </div>

            {filteredProducts.length === 0 ? (
                <div className="py-16 text-center">
                    <p className="text-zinc-600 text-base">Nothing matched that. Try a shorter or different word.</p>
                    {searchTerm && (
                        <button
                            onClick={() => setSearchParams({})}
                            className="mt-4 text-xs text-red-600 hover:underline cursor-pointer font-semibold"
                        >
                            View all products
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {filteredProducts.map((product) => (
                        <Link key={product._id} to={`/products/${product._id}`} className="block">
                            <Card product={product} />
                        </Link>
                    ))}
                </div>
            )}
            </div>
        </div>
    );
};
export default Products;