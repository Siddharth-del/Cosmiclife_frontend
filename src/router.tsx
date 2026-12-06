import type { ComponentType } from "react";
import { createBrowserRouter, redirect, type LoaderFunction } from "react-router";
import RootLayout, { AppFallback, loader as rootLoader } from "@/layouts/RootLayout";
import HomePage, { loader as homeLoader } from "@/pages/HomePage";
import ErrorPage from "@/pages/ErrorPage";
import NotFoundPage from "@/pages/NotFoundPage";

type PageModule = { default: ComponentType; loader?: LoaderFunction };

const page = (load: () => Promise<PageModule>) => async () => {
  const m = await load();
  return m.loader ? { Component: m.default, loader: m.loader } : { Component: m.default };
};

export const router = createBrowserRouter([
  {
    path: "/admin",
    HydrateFallback: AppFallback,
    lazy: async () => {
      const m = await import("@/layouts/AdminLayout");
      return { Component: m.default, ErrorBoundary: m.AdminError };
    },
    children: [
      { index: true, lazy: page(() => import("@/pages/admin/AdminDashboard")) },
      { path: "orders", lazy: page(() => import("@/pages/admin/AdminOrders")) },
      { path: "orders/:id", lazy: page(() => import("@/pages/admin/AdminOrderDetail")) },
      { path: "products", lazy: page(() => import("@/pages/admin/AdminProducts")) },
      { path: "products/new", lazy: page(() => import("@/pages/admin/AdminProductEdit")) },
      { path: "products/:id", lazy: page(() => import("@/pages/admin/AdminProductEdit")) },
      { path: "categories", lazy: page(() => import("@/pages/admin/AdminCategories")) },
      { path: "product-types", lazy: page(() => import("@/pages/admin/AdminProductTypes")) },
      { path: "banners", lazy: page(() => import("@/pages/admin/AdminBanners")) },
      { path: "coupons", lazy: page(() => import("@/pages/admin/AdminCoupons")) },
      { path: "customers", lazy: page(() => import("@/pages/admin/AdminCustomers")) },
      { path: "users", lazy: page(() => import("@/pages/admin/AdminUsers")) },
      { path: "carts", lazy: page(() => import("@/pages/admin/AdminCarts")) },
      { path: "returns", lazy: page(() => import("@/pages/admin/AdminReturns")) },
      { path: "addresses", lazy: page(() => import("@/pages/admin/AdminAddresses")) },
      { path: "*", lazy: page(() => import("@/pages/admin/AdminNotFound")) },
    ],
  },
  {
    path: "/",
    id: "root",
    Component: RootLayout,
    loader: rootLoader,
    HydrateFallback: AppFallback,
    ErrorBoundary: ErrorPage,
    children: [
      {
        ErrorBoundary: ErrorPage,
        children: [
          { index: true, Component: HomePage, loader: homeLoader },
          { path: "collections/:slug", lazy: page(() => import("@/pages/CollectionPage")) },
          { path: "products/:slug", lazy: page(() => import("@/pages/ProductPage")) },
          { path: "recommendations", lazy: page(() => import("@/pages/RecommendationsPage")) },
          { path: "build-your-box", loader: () => redirect("/collections/all") },
          { path: "help/:slug", lazy: page(() => import("@/pages/HelpPage")) },
          { path: "about", lazy: page(() => import("@/pages/AboutPage")) },
          { path: "account", lazy: page(() => import("@/pages/AccountPage")) },
          { path: "account/orders/:orderId", lazy: page(() => import("@/pages/OrderPage")) },
          { path: "account/returns", lazy: page(() => import("@/pages/ReturnsPage")) },
          { path: "wishlist", lazy: page(() => import("@/pages/WishlistPage")) },
          { path: "checkout", lazy: page(() => import("@/pages/CheckoutPage")) },
          { path: "*", Component: NotFoundPage },
        ],
      },
    ],
  },
]);
