import Button from "./Button.jsx";
import { useCart } from "../context/CartContext.jsx";
import toast from "react-hot-toast";
import ProductImage from "./ProductImage.jsx";

const Card = ({ product }) => {
    const { addToCart } = useCart();
    const categoryName = product?.category?.name || product?.category || "Product";

    const stock = Number(product?.stock);
    const isOutOfStock = stock <= 0;
    const isLowStock = !isOutOfStock && stock <= 5;

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (isOutOfStock) {
            toast.error("Sorry, this one is sold out.");
            return;
        }

        addToCart({
            ...product,
            id: product._id || product.id,
            stock: product.stock,
        });
        toast.success(`Added ${product.name} to your cart`);
    };

    return (
        <article className="group h-full bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col text-zinc-900 transition hover:border-red-500 hover:shadow-lg">
            <div className="relative overflow-hidden bg-zinc-100">
                <ProductImage
                    image={product.image}
                    alt={product.name}
                    name={product.name}
                    category={categoryName}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackClassName="aspect-[4/3] w-full"
                />
                {isOutOfStock && (
                    <span className="absolute inset-x-0 bottom-0 bg-[#221c16]/80 py-1 text-center text-[11px] font-semibold uppercase tracking-wider text-[#fffaf4]">
                        Sold out
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] uppercase tracking-wider text-zinc-500">{categoryName}</p>
                <h3 className="mt-1 text-sm font-semibold leading-snug text-zinc-900 line-clamp-1">
                    {product.name}
                </h3>
                <p className="mt-1 text-sm text-zinc-500 line-clamp-2 leading-relaxed">
                    {product.description || "No description yet."}
                </p>

                <div className="mt-auto pt-4 flex items-end justify-between gap-3">
                    <div>
                        <p className="text-base font-bold text-zinc-900 tabular-nums">
                            {Number(product.price || 0).toLocaleString()}{" "}
                            <span className="text-xs font-medium text-zinc-500">RWF</span>
                        </p>
                        {isLowStock && (
                            <p className="text-xs text-red-600">Only {stock} left</p>
                        )}
                    </div>
                    {isOutOfStock ? (
                        <button
                            type="button"
                            disabled
                            className="text-sm text-zinc-400 px-3 py-2 cursor-not-allowed"
                        >
                            Unavailable
                        </button>
                    ) : (
                        <Button buttonText="Add to cart" onClick={handleAddToCart} />
                    )}
                </div>
            </div>
        </article>
    );
};

export default Card;
