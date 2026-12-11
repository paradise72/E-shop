import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";
import ProductImage from "../components/ProductImage.jsx";
import { createProductSchema } from "../validations/productValidation.js";
import { useCreateProduct } from "../hooks/useProducts.js";
import { useCategories, useCreateCategory } from "../hooks/useCategories.js";
import toast from "react-hot-toast";
import { FaPlus, FaTimes } from "react-icons/fa";

export const CreateProduct = () => {
    const navigate = useNavigate();
    const { mutate: createProduct, isPending, error: serverError, isSuccess } = useCreateProduct();
    const {
        data: categoriesData,
        isLoading: isLoadingCategories,
        isError: isCategoryError,
        error: categoryError,
        refetch: refetchCategories,
    } = useCategories();
    const { mutate: createCategoryMutation, isPending: isCreatingCategory } = useCreateCategory();

    const [isAddingNewCat, setIsAddingNewCat] = useState(false);
    const [newCatName, setNewCatName] = useState("");

    const categories = Array.isArray(categoriesData?.data)
        ? categoriesData.data
        : Array.isArray(categoriesData)
        ? categoriesData
        : [];

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(createProductSchema),
        defaultValues: {
            name: "",
            description: "",
            price: "",
            stock: "",
            category: "",
            image: "",
        },
    });

    const watchedName = watch("name");
    const watchedCategory = watch("category");
    const watchedImage = watch("image");

    const selectedCategoryObj = categories.find(
        (c) => (c._id || c.id) === watchedCategory
    );

    const handleCreateCategoryInline = (e) => {
        e.preventDefault();
        const trimmed = newCatName.trim();
        if (!trimmed) {
            toast.error("Please enter a category name");
            return;
        }

        createCategoryMutation(
            { name: trimmed },
            {
                onSuccess: (res) => {
                    toast.success(`Category "${trimmed}" created!`);
                    const newId = res?.data?._id || res?.data?.id || res?._id;
                    if (newId) {
                        setValue("category", newId, { shouldValidate: true });
                    }
                    setNewCatName("");
                    setIsAddingNewCat(false);
                    refetchCategories();
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to create category");
                },
            }
        );
    };

    const onSubmit = (formData) => {
        const payload = {
            name: formData.name,
            description: formData.description,
            price: Number(formData.price),
            stock: Number(formData.stock),
            category: formData.category,
            image: formData.image?.trim() || "",
        };

        createProduct(payload, {
            onSuccess: () => {
                toast.success("Product created successfully!");
                reset();
                navigate("/products");
            },
            onError: (err) => {
                toast.error(err.message || "Failed to create product");
            },
        });
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg p-8 rounded-2xl shadow-xl">
                <div className="mb-6">
                    <Link
                        to="/products"
                        className="text-zinc-400 hover:text-white text-xs transition inline-flex items-center gap-1"
                    >
                        &larr; Back to Products
                    </Link>
                    <h1 className="text-xl font-bold mt-2">Create New Product</h1>
                    <p className="text-zinc-400 text-sm">Add a new item to your product catalog</p>
                </div>

                {serverError && (
                    <div className="mb-5 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs text-center">
                        {serverError.message}
                    </div>
                )}

                {isSuccess && (
                    <div className="mb-5 p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-xs text-center">
                        Product created successfully!
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-zinc-300">Product Name</label>
                        <input
                            type="text"
                            placeholder="Wireless Mechanical Keyboard"
                            {...register("name")}
                            className={`bg-zinc-800/80 border ${
                                errors.name ? "border-red-500" : "border-zinc-700"
                            } rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-red-500 transition`}
                        />
                        {errors.name && (
                            <span className="text-red-400 text-xs">{errors.name.message}</span>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-zinc-300">Category</label>
                            <button
                                type="button"
                                onClick={() => setIsAddingNewCat(!isAddingNewCat)}
                                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition"
                            >
                                {isAddingNewCat ? (
                                    <>
                                        <FaTimes className="text-[10px]" /> Cancel
                                    </>
                                ) : (
                                    <>
                                        <FaPlus className="text-[10px]" /> + New Category
                                    </>
                                )}
                            </button>
                        </div>

                        {isAddingNewCat ? (
                            <div className="flex gap-2 mt-1">
                                <input
                                    type="text"
                                    value={newCatName}
                                    onChange={(e) => setNewCatName(e.target.value)}
                                    placeholder="Enter category name..."
                                    className="flex-1 bg-zinc-800/80 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-red-500 transition"
                                />
                                <button
                                    type="button"
                                    onClick={handleCreateCategoryInline}
                                    disabled={isCreatingCategory}
                                    className="bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-xs px-3 py-2 rounded-xl transition font-semibold"
                                >
                                    {isCreatingCategory ? "Adding..." : "Add"}
                                </button>
                            </div>
                        ) : (
                            <select
                                {...register("category")}
                                disabled={isLoadingCategories}
                                aria-invalid={Boolean(errors.category)}
                                className={`bg-zinc-800/80 border ${
                                    errors.category ? "border-red-500" : "border-zinc-700"
                                } rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-red-500 transition`}
                            >
                                <option value="" className="bg-zinc-900 text-zinc-400">
                                    {isLoadingCategories
                                        ? "Loading categories..."
                                        : isCategoryError
                                        ? "Error loading categories"
                                        : categories.length === 0
                                        ? "No categories found - Click '+ New Category' above"
                                        : "Select a category"}
                                </option>
                                {categories.map((cat) => (
                                    <option
                                        key={cat._id || cat.id}
                                        value={cat._id || cat.id}
                                        className="bg-zinc-900 text-white"
                                    >
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                        )}

                        {isCategoryError && (
                            <div className="flex items-center justify-between gap-3 text-xs text-red-400">
                                <span>{categoryError?.message || "Failed to load categories."}</span>
                                <button
                                    type="button"
                                    onClick={() => refetchCategories()}
                                    className="shrink-0 underline hover:text-red-300"
                                >
                                    Try again
                                </button>
                            </div>
                        )}
                        {errors.category && (
                            <span className="text-red-400 text-xs">{errors.category.message}</span>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-zinc-300">Description</label>
                        <textarea
                            rows="3"
                            placeholder="Detailed description of the product..."
                            {...register("description")}
                            className={`bg-zinc-800/80 border ${
                                errors.description ? "border-red-500" : "border-zinc-700"
                            } rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-red-500 transition resize-none`}
                        />
                        {errors.description && (
                            <span className="text-red-400 text-xs">{errors.description.message}</span>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-zinc-300">Price (RWF)</label>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="89000"
                                {...register("price")}
                                className={`bg-zinc-800/80 border ${
                                    errors.price ? "border-red-500" : "border-zinc-700"
                                } rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-red-500 transition`}
                            />
                            {errors.price && (
                                <span className="text-red-400 text-xs">{errors.price.message}</span>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-zinc-300">Stock Quantity</label>
                            <input
                                type="number"
                                placeholder="25"
                                {...register("stock")}
                                className={`bg-zinc-800/80 border ${
                                    errors.stock ? "border-red-500" : "border-zinc-700"
                                } rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-red-500 transition`}
                            />
                            {errors.stock && (
                                <span className="text-red-400 text-xs">{errors.stock.message}</span>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-zinc-300">
                            Image URL (optional - auto fallback provided)
                        </label>
                        <input
                            type="text"
                            placeholder="https://images.unsplash.com/photo-..."
                            {...register("image")}
                            className={`bg-zinc-800/80 border ${
                                errors.image ? "border-red-500" : "border-zinc-700"
                            } rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-red-500 transition`}
                        />
                        {errors.image && (
                            <span className="text-red-400 text-xs">{errors.image.message}</span>
                        )}

                        {/* Live Image Preview */}
                        <div className="mt-2 flex items-center gap-3 p-3 bg-zinc-800/50 rounded-xl border border-zinc-700/60">
                            <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-zinc-700 flex items-center justify-center">
                                <ProductImage
                                    image={watchedImage}
                                    name={watchedName}
                                    category={selectedCategoryObj?.name || ""}
                                    className="w-full h-full object-cover"
                                    fallbackClassName="w-full h-full"
                                />
                            </div>
                            <div className="text-xs text-zinc-400">
                                <p className="font-semibold text-zinc-300">Image Preview</p>
                                <p className="text-[11px] text-zinc-400">
                                    {watchedImage
                                        ? "Custom image loaded"
                                        : "Using smart automatic category fallback"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4">
                        <Button
                            buttonText={isPending ? "Creating..." : "Create Product"}
                            type="submit"
                            disabled={isPending || isSubmitting}
                        />
                    </div>
                </form>
            </div>
        </div>
    );
};
export default CreateProduct;