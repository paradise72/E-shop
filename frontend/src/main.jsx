import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { Toaster } from "react-hot-toast";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            staleTime: 60 * 1000,
        },
    },
});

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <CartProvider>
                    <ThemeProvider>
                        <Toaster
                            position="top-right"
                            toastOptions={{
                                style: {
                                    background: "#ffffff",
                                    color: "#222222",
                                    border: "1px solid #ededed",
                                    borderRadius: "0.625rem",
                                    fontSize: "0.875rem",
                                },
                                success: {
                                    iconTheme: {
                                        primary: "#008ecc",
                                        secondary: "#ffffff",
                                    },
                                },
                            }}
                        />
                        <App />
                    </ThemeProvider>
                </CartProvider>
            </AuthProvider>
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    </StrictMode>
);
