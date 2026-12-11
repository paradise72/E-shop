import client from "./client.js";

// Admin: View all transactions made on the app
export const getAllTransactions = async (params = {}) => {
    try {
        const query = new URLSearchParams(params).toString();
        const res = await client.get(`/payments${query ? `?${query}` : "?limit=200"}`);
        return res.data;
    } catch (e) {
        const message = e.response?.data?.message || e.response?.data?.error || e.message || "Failed to fetch transactions";
        throw new Error(message);
    }
};

// Admin: View transaction statistics
export const getTransactionStats = async () => {
    try {
        const res = await client.get("/payments/stats");
        return res.data?.data || res.data;
    } catch (e) {
        const message = e.response?.data?.message || e.response?.data?.error || e.message || "Failed to fetch transaction stats";
        throw new Error(message);
    }
};

// Admin: View all orders
export const getAllOrders = async () => {
    try {
        const res = await client.get("/orders");
        return res.data?.data || res.data;
    } catch (e) {
        const message = e.response?.data?.message || e.response?.data?.error || e.message || "Failed to fetch orders";
        throw new Error(message);
    }
};

// Admin: Update order status
export const updateOrderStatus = async (orderId, status) => {
    try {
        const res = await client.patch(`/orders/${orderId}/status`, { status });
        return res.data;
    } catch (e) {
        const message = e.response?.data?.message || e.response?.data?.error || e.message || "Failed to update order status";
        throw new Error(message);
    }
};

// Buyer: Checkout direct (adds order & payment transaction)
export const checkoutDirect = async (checkoutData) => {
    try {
        const res = await client.post("/orders/checkout", checkoutData);
        return res.data;
    } catch (e) {
        const message = e.response?.data?.message || e.response?.data?.error || e.message || "Failed to complete transaction";
        throw new Error(message);
    }
};

// Buyer: Get my orders
export const getMyOrders = async () => {
    try {
        const res = await client.get("/orders/my-orders");
        return res.data?.data || res.data;
    } catch (e) {
        const message = e.response?.data?.message || e.response?.data?.error || e.message || "Failed to fetch your orders";
        throw new Error(message);
    }
};

// Buyer: Get my payments
export const getMyPayments = async () => {
    try {
        const res = await client.get("/payments/my-payments");
        return res.data?.data || res.data;
    } catch (e) {
        const message = e.response?.data?.message || e.response?.data?.error || e.message || "Failed to fetch your payments";
        throw new Error(message);
    }
};
