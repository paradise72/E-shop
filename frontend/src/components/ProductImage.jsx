import { useState, useEffect } from "react";
import { FaImage } from "react-icons/fa";
import { API_BASE_URL } from "../api/client.js";

const API_ORIGIN = API_BASE_URL.match(/^https?:\/\/[^/]+/i)?.[0] || "";

const FALLBACK_CATEGORY_IMAGES = {
    laptop: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80",
    computer: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
    phone: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    smartphone: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    camera: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
    tv: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=800&q=80",
    mouse: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
    keyboard: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
    electronic: "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80",
    motobike: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
    bike: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80",
    car: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    transport: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80",
    driving: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    strawberry: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80",
    fruit: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80",
    vegetable: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
    produce: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80",
    oil: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80",
    food: "https://images.unsplash.com/photo-1506617420156-8e4536971650?auto=format&fit=crop&w=800&q=80",
    iron: "https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80",
    construction: "https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80",
    pomp: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
    cloth: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80",
    fashion: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80",
    table: "https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=800&q=80",
    furniture: "https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=800&q=80",
    sport: "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=800&q=80",
    default: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
};

export const getSmartFallbackImage = (name = "", category = "") => {
    const text = `${name} ${category}`.toLowerCase();
    for (const [key, url] of Object.entries(FALLBACK_CATEGORY_IMAGES)) {
        if (key !== "default" && text.includes(key)) {
            return url;
        }
    }
    return FALLBACK_CATEGORY_IMAGES.default;
};

const resolveImageUrl = (image) => {
    if (typeof image !== "string" || !image.trim()) return "";

    const source = image.trim();
    if (/^(https?:|data:|blob:)/i.test(source)) return source;
    if (source.startsWith("//")) return `${window.location.protocol}${source}`;

    const apiOrigin = API_ORIGIN || window.location.origin;
    return `${apiOrigin}/${source.replace(/^\/+/, "")}`;
};

const ProductImage = ({
    image,
    alt = "",
    name = "",
    category = "",
    className = "",
    fallbackClassName = "",
}) => {
    const primarySrc = resolveImageUrl(image);
    const fallbackSrc = getSmartFallbackImage(name || alt, category);

    const [currentSrc, setCurrentSrc] = useState(primarySrc || fallbackSrc);
    const [triedFallback, setTriedFallback] = useState(!primarySrc);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        const nextPrimary = resolveImageUrl(image);
        if (nextPrimary) {
            setCurrentSrc(nextPrimary);
            setTriedFallback(false);
            setHasError(false);
        } else {
            setCurrentSrc(fallbackSrc);
            setTriedFallback(true);
            setHasError(false);
        }
    }, [image, fallbackSrc]);

    const handleError = () => {
        if (!triedFallback && fallbackSrc && currentSrc !== fallbackSrc) {
            setCurrentSrc(fallbackSrc);
            setTriedFallback(true);
        } else {
            setHasError(true);
        }
    };

    if (hasError || !currentSrc) {
        return (
            <div
                className={`flex flex-col items-center justify-center bg-zinc-100 text-zinc-600 p-4 text-center border border-zinc-200 ${fallbackClassName}`}
                role="img"
                aria-label={alt || name || "Product image unavailable"}
            >
                <FaImage className="text-2xl text-zinc-400 mb-1" aria-hidden="true" />
                <span className="text-[11px] text-zinc-600 font-medium truncate max-w-[90%]">
                    {name || alt || "Product"}
                </span>
            </div>
        );
    }

    return (
        <img
            src={currentSrc}
            alt={alt || name || "Product image"}
            className={className}
            onError={handleError}
            loading="lazy"
        />
    );
};

export default ProductImage;
