import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    reduceProductStock,
    getMySellerProducts,
    increaseProductStock,
    updateProductStock,
} from "../api/products.js";

export const useProducts = () => {
    return useQuery({
        queryKey: ["products"],
        queryFn: getAllProducts,
    });
};

export const useProduct = (id) => {
    return useQuery({
        queryKey: ["products", id],
        queryFn: () => getProductById(id),
        enabled: !!id,
    });
};

export const useCreateProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
        },
    });
};

export const useUpdateProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }) => updateProduct(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
        },
    });
};

export const useDeleteProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
        },
    });
};

export const useReduceStock = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, quantity }) => reduceProductStock(id, quantity),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["seller-products"] });
        },
    });
};

export const useMySellerProducts = () => {
    return useQuery({
        queryKey: ["seller-products"],
        queryFn: getMySellerProducts,
    });
};

export const useIncreaseStock = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, amount }) => increaseProductStock(id, amount),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["seller-products"] });
        },
    });
};

export const useUpdateStock = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, stock }) => updateProductStock(id, stock),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["seller-products"] });
        },
    });
};
