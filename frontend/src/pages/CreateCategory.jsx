import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";
import { createCategorySchema } from "../validations/categoryValidation.js";
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from "../hooks/useCategories.js";
import { FaEdit, FaTrash, FaTimes } from "react-icons/fa";
import toast from "react-hot-toast";

export const CreateCategory = () => {
    const navigate = useNavigate();
    const { mutate: createCategory, isPending, error: serverError, isSuccess } = useCreateCategory();
    const { data: categoriesData, isLoading: isLoadingCategories } = useCategories();

    const { mutate: updateCategory, isPending: isUpdating } = useUpdateCategory();
    const { mutate: deleteCategory, isPending: isDeleting } = useDeleteCategory();

    const [editingCat, setEditingCat] = useState(null);
    const [editName, setEditName] = useState("");

    const handleSaveCatEdit = (e) => {
        e.preventDefault();
        if (!editingCat || !editName.trim()) return;

        updateCategory(
            { id: editingCat._id, data: { name: editName.trim() } },
            {
                onSuccess: () => {
                    toast.success("Category updated successfully!");
                    setEditingCat(null);
                    setEditName("");
                },
                onError: (err) => {
                    toast.error(err.message || "Failed to update category");
                },
            }
        );
    };

    const handleDeleteCat = (cat) => {
        if (!window.confirm(`Delete category "${cat.name}"?`)) return;

        deleteCategory(cat._id, {
            onSuccess: () => {
                toast.success("Category deleted successfully!");
            },
            onError: (err) => {
                toast.error(err.message || "Failed to delete category");
            },
        });
    };

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(createCategorySchema),
        defaultValues: {
            name: "",
            description: "",
        },
    });

    const onSubmit = (formData) => {
        const payload = {
            name: formData.name.trim(),
            description: formData.description ? formData.description.trim() : "",
        };

        createCategory(payload, {
            onSuccess: () => {
                toast.success("Category created successfully!");
                reset();
            },
            onError: (err) => {
                toast.error(err.message || "Failed to create category");
            },
        });
    };

    const categories = Array.isArray(categoriesData?.data)
        ? categoriesData.data
        : Array.isArray(categoriesData)
        ? categoriesData
        : [];

    return (
        <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg p-8 rounded-2xl shadow-xl flex flex-col gap-6">
                <div>
                    <Link
                        to="/admin"
                        className="text-zinc-500 hover:text-zinc-300 text-xs transition"
                    >
                        &larr; Back to Admin Dashboard
                    </Link>
                    <h1 className="text-xl font-bold mt-2">Create New Category</h1>
                    <p className="text-zinc-400 text-sm">Add a new product category (Admin only)</p>
                </div>

                {serverError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs text-center">
                        {serverError.message}
                    </div>
                )}

                {isSuccess && (
                    <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-xs text-center">
                        Category created successfully!
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-zinc-300">Category Name</label>
                        <input
                            type="text"
                            placeholder="e.g. Computers & Laptops"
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
                        <label className="text-xs font-semibold text-zinc-300">Description (Optional)</label>
                        <textarea
                            rows="3"
                            placeholder="Brief description of this category..."
                            {...register("description")}
                            className={`bg-zinc-800/80 border ${
                                errors.description ? "border-red-500" : "border-zinc-700"
                            } rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-red-500 transition resize-none`}
                        />
                        {errors.description && (
                            <span className="text-red-400 text-xs">{errors.description.message}</span>
                        )}
                    </div>

                    <div className="mt-2">
                        <Button
                            buttonText={isPending ? "Creating..." : "Create Category"}
                            type="submit"
                            disabled={isPending || isSubmitting}
                        />
                    </div>
                </form>

                {/* Existing Categories List with Edit/Delete */}
                <div className="border-t border-zinc-800 pt-5">
                    <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
                        Existing Categories ({categories.length})
                    </h2>
                    {isLoadingCategories ? (
                        <p className="text-xs text-zinc-500">Loading categories...</p>
                    ) : categories.length === 0 ? (
                        <p className="text-xs text-zinc-500">No categories found.</p>
                    ) : (
                        <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                            {categories.map((cat) => (
                                <div
                                    key={cat._id}
                                    className="bg-zinc-800 border border-zinc-700/80 text-zinc-300 text-xs px-3 py-1.5 rounded-xl flex items-center gap-2"
                                >
                                    {editingCat?._id === cat._id ? (
                                        <form onSubmit={handleSaveCatEdit} className="flex items-center gap-1">
                                            <input
                                                type="text"
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                                className="bg-zinc-900 border border-zinc-600 rounded px-1.5 py-0.5 text-xs text-white outline-none focus:border-purple-400"
                                                autoFocus
                                            />
                                            <button
                                                type="submit"
                                                disabled={isUpdating}
                                                className="text-emerald-400 hover:text-emerald-300 font-bold"
                                            >
                                                ✓
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingCat(null)}
                                                className="text-zinc-500 hover:text-white"
                                            >
                                                ✕
                                            </button>
                                        </form>
                                    ) : (
                                        <>
                                            <span className="font-medium">{cat.name}</span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingCat(cat);
                                                    setEditName(cat.name);
                                                }}
                                                className="text-zinc-500 hover:text-zinc-300 transition"
                                                title="Edit category"
                                            >
                                                <FaEdit className="text-[10px]" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteCat(cat)}
                                                disabled={isDeleting}
                                                className="text-zinc-500 hover:text-red-400 transition"
                                                title="Delete category"
                                            >
                                                <FaTrash className="text-[10px]" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
export default CreateCategory;
