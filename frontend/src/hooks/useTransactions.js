import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getAllTransactions,
    getTransactionStats,
    getAllOrders,
    updateOrderStatus,
    checkoutDirect,
    getMyOrders,
    getMyPayments,
} from "../api/transactions.js";

export const useTransactions = (params = {}) => {
    return useQuery({
        queryKey: ["transactions", params],
        queryFn: () => getAllTransactions(params),
    });
};

export const useTransactionStats = () => {
    return useQuery({
        queryKey: ["transaction-stats"],
        queryFn: getTransactionStats,
    });
};

export const useAllOrders = () => {
    return useQuery({
        queryKey: ["admin-orders"],
        queryFn: getAllOrders,
    });
};

export const useUpdateOrderStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ orderId, status }) => updateOrderStatus(orderId, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
        },
    });
};

export const useCheckout = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: checkoutDirect,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["seller-products"] });
            queryClient.invalidateQueries({ queryKey: ["my-orders"] });
            queryClient.invalidateQueries({ queryKey: ["my-payments"] });
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
        },
    });
};

export const useMyOrders = () => {
    return useQuery({
        queryKey: ["my-orders"],
        queryFn: getMyOrders,
    });
};

export const useMyPayments = () => {
    return useQuery({
        queryKey: ["my-payments"],
        queryFn: getMyPayments,
    });
};
