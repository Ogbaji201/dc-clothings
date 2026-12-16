"use client";

import { useEffect, useMemo, useState } from "react";
import InventoryStockEditor from "./InventoryStockEditor";

type InventoryProduct = {
  id: string;
  productId: string;
  variantId: string | null;
  name: string;
  slug: string;
  base_price: number;
  stock_quantity: number;
  inventory_mode: "product" | "variant";
  size: string | null;
  color: string | null;
  is_active: boolean;
  is_featured: boolean;
  category_id: string | null;
};

type Category = {
  id: string;
  name: string;
};

type InventoryFiltersProps = {
  products: InventoryProduct[];
  categories: Category[];
  productCount: number;
};

function getStockStatus(stock: number) {
  if (stock <= 0) return "out";
  if (stock <= 5) return "low";
  return "in";
}

export default function InventoryFilters({
  products,
  categories,
  productCount,
}: InventoryFiltersProps) {
  const [inventoryProducts, setInventoryProducts] =
    useState<InventoryProduct[]>(products);

  // Keep local state in sync whenever the server sends fresh data.
  useEffect(() => {
    setInventoryProducts(products);
  }, [products]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [stockStatus, setStockStatus] = useState("all");

  function handleStockUpdated(rowId: string, newStock: number) {
    setInventoryProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === rowId
          ? { ...product, stock_quantity: newStock }
          : product
      )
    );
  }

  const filteredProducts = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return inventoryProducts.filter((product) => {
      const searchableText = [
        product.name,
        product.slug,
        product.size ?? "",
        product.color ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !searchTerm || searchableText.includes(searchTerm);

      const matchesCategory =
        category === "all" || product.category_id === category;

      const matchesStock =
        stockStatus === "all" ||
        getStockStatus(product.stock_quantity ?? 0) === stockStatus;

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [inventoryProducts, search, category, stockStatus]);

  const totalStock = useMemo(
    () =>
      inventoryProducts.reduce(
        (total, product) =>
          total + (product.stock_quantity ?? 0),
        0
      ),
    [inventoryProducts]
  );

  const lowStockCount = useMemo(
    () =>
      inventoryProducts.filter((product) => {
        const stock = product.stock_quantity ?? 0;
        return stock > 0 && stock <= 5;
      }).length,
    [inventoryProducts]
  );

  const outOfStockCount = useMemo(
    () =>
      inventoryProducts.filter(
        (product) => (product.stock_quantity ?? 0) <= 0
      ).length,
    [inventoryProducts]
  );

  const hasFilters =
    search !== "" || category !== "all" || stockStatus !== "all";

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setStockStatus("all");
  }

  function showStockStatus(status: string) {
    setStockStatus(status);
    setSearch("");
    setCategory("all");
  }

  return (
    <>
      <div className="admin-overview">
        <div className="admin-stat-card">
          <span>Products</span>
          <strong>{productCount}</strong>
          <p>Total products in the catalogue.</p>
        </div>

        <div className="admin-stat-card">
          <span>Total Stock</span>
          <strong>{totalStock.toLocaleString("en-NG")}</strong>
          <p>Total units across product stock and active variants.</p>
        </div>

        <button
          type="button"
          className="admin-stat-card admin-inventory-stat-button"
          onClick={() => showStockStatus("low")}
          aria-label={`Show ${lowStockCount} low-stock products or variants`}
        >
          <span>Low Stock</span>
          <strong>{lowStockCount.toLocaleString("en-NG")}</strong>
          <p>
            Products or variants with 1–5 units remaining. View
            items
          </p>
        </button>

        <button
          type="button"
          className="admin-stat-card admin-inventory-stat-button"
          onClick={() => showStockStatus("out")}
          aria-label={`Show ${outOfStockCount} out-of-stock products or variants`}
        >
          <span>Out of Stock</span>
          <strong>
            {outOfStockCount.toLocaleString("en-NG")}
          </strong>
          <p>
            Products or variants with no units available. View
            items
          </p>
        </button>
      </div>

      <div className="admin-inventory-filters">
        <div className="admin-inventory-search">
          <label htmlFor="inventory-search">Search</label>
          <input
            id="inventory-search"
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search product, size or colour..."
          />
        </div>

        <div className="admin-inventory-filter">
          <label htmlFor="inventory-category">Category</label>
          <select
            id="inventory-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-inventory-filter">
          <label htmlFor="inventory-stock">Stock Status</label>
          <select
            id="inventory-stock"
            value={stockStatus}
            onChange={(event) =>
              setStockStatus(event.target.value)
            }
          >
            <option value="all">All Stock</option>
            <option value="in">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>

        <div className="admin-inventory-filter-action">
          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div className="admin-inventory-results">
        <span>
          Showing {filteredProducts.length} of{" "}
          {inventoryProducts.length} stock records ({productCount}{" "}
          products)
        </span>
      </div>

      <div className="admin-table-wrapper">
        {filteredProducts.length === 0 ? (
          <div className="admin-empty-state">
            <h3>No matching inventory records</h3>
            <p>Try changing your search or filter selections.</p>
          </div>
        ) : (
          <table className="admin-table admin-inventory-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Variant</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Stock Status</th>
                <th>Catalogue Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const stock = product.stock_quantity ?? 0;
                const status = getStockStatus(stock);

                const stockLabel =
                  status === "out"
                    ? "Out of Stock"
                    : status === "low"
                      ? "Low Stock"
                      : "In Stock";

                const stockClass =
                  status === "out"
                    ? "admin-stock-status-out"
                    : status === "low"
                      ? "admin-stock-status-low"
                      : "admin-stock-status-in";

                const variantDescription = [
                  product.color,
                  product.size,
                ]
                  .filter(Boolean)
                  .join(" / ");

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-table-primary">
                        {product.name}
                      </div>
                      <div className="admin-table-secondary">
                        {product.slug}
                      </div>
                    </td>

                    <td>
                      {product.inventory_mode === "variant"
                        ? variantDescription ||
                          "Variant details unavailable"
                        : "Product-level stock"}
                    </td>

                    <td>
                      {product.category_id
                        ? categories.find(
                            (item) =>
                              item.id === product.category_id
                          )?.name || "Uncategorised"
                        : "Uncategorised"}
                    </td>

                    <td>
                      ₦
                      {Number(product.base_price).toLocaleString(
                        "en-NG"
                      )}
                    </td>

                    <td>
                      {product.inventory_mode === "variant" ? (
                        <span>
                          {stock.toLocaleString("en-NG")} units
                        </span>
                      ) : (
                        <InventoryStockEditor
                          productId={product.productId}
                          initialStock={stock}
                          inventoryMode="product"
                          onStockUpdated={(
                            _productId,
                            updatedStock
                          ) =>
                            handleStockUpdated(
                              product.id,
                              updatedStock
                            )
                          }
                        />
                      )}
                    </td>

                    <td>
                      <span
                        className={`admin-stock-status ${stockClass}`}
                      >
                        {stockLabel}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          product.is_active
                            ? "admin-status admin-status-active"
                            : "admin-status admin-status-inactive"
                        }
                      >
                        {product.is_active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <a
                        href={`/admin/products/${product.productId}`}
                        className="admin-table-action"
                      >
                        Manage
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}