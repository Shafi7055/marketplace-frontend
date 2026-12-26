import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import api from "../api";
import { ProductCard, CATEGORIES } from "../components/UI";
import { ProductGridSkeleton } from "../components/Skeletons";

export default function Shop({ add, cart, decrease, requestRemove }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({ products: [], total: 0, page: 1, pages: 1, categories: CATEGORIES });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true");
  const [discounted, setDiscounted] = useState(searchParams.get("discounted") === "true");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  useEffect(() => {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (category) params.category = category;
    if (minPrice !== "") params.minPrice = minPrice;
    if (maxPrice !== "") params.maxPrice = maxPrice;
    if (sort !== "newest") params.sort = sort;
    if (inStock) params.inStock = "true";
    if (discounted) params.discounted = "true";
    if (page > 1) params.page = String(page);
    setSearchParams(params, { replace: true });

    let active = true;
    setLoading(true);
    setError("");
    api.get("/products", { params: { ...params, page, limit: 8 } })
      .then(r => {
        if (!active) return;
        setData({
          products: r.data.products || [],
          total: r.data.total || 0,
          page: r.data.page || 1,
          pages: r.data.pages || 1,
          categories: r.data.categories?.length ? r.data.categories : CATEGORIES
        });
      })
      .catch(err => {
        if (active) setError(err.message || "Could not fetch products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [search, category, minPrice, maxPrice, sort, inStock, discounted, page, setSearchParams]);

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setInStock(false);
    setDiscounted(false);
    setPage(1);
  };

  const categoriesList = [...new Set([...CATEGORIES, ...(data.categories || [])])];

  return (
    <section className="shop-page">
      <div className="section-title">
        <div>
          <small>All groceries</small>
          <h1>Shop Fresh</h1>
        </div>
        <span className="result-count">{loading ? "Loading…" : `${data.total} product${data.total === 1 ? "" : "s"} found`}</span>
      </div>

      <div className="filters-panel">
        <div className="filters-row">
          <label className="search-field">
            <Search size={18} />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by product name, description, or category…"
            />
          </label>
          <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }} aria-label="Filter by category">
            <option value="">All categories</option>
            {categoriesList.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }} aria-label="Sort products">
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Biggest Discount</option>
            <option value="name_asc">Name: A–Z</option>
          </select>
        </div>

        <div className="filters-row secondary-filters">
          <div className="price-range">
            <SlidersHorizontal size={15} />
            <input
              type="number"
              min="0"
              placeholder="Min ৳"
              value={minPrice}
              onChange={e => { setMinPrice(e.target.value); setPage(1); }}
            />
            <span>–</span>
            <input
              type="number"
              min="0"
              placeholder="Max ৳"
              value={maxPrice}
              onChange={e => { setMaxPrice(e.target.value); setPage(1); }}
            />
          </div>
          <label className="check-pill">
            <input type="checkbox" checked={inStock} onChange={e => { setInStock(e.target.checked); setPage(1); }} />
            In stock only
          </label>
          <label className="check-pill">
            <input type="checkbox" checked={discounted} onChange={e => { setDiscounted(e.target.checked); setPage(1); }} />
            On offer
          </label>
          <button type="button" className="reset-btn" onClick={resetFilters}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : data.products.length ? (
        <>
          <div className="grid">
            {data.products.map(p => (
              <ProductCard key={p._id} product={p} cart={cart} add={add} decrease={decrease} requestRemove={requestRemove} />
            ))}
          </div>
          {data.pages > 1 && (
            <div className="pagination" aria-label="Pagination">
              <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</button>
              {Array.from({ length: data.pages }, (_, i) => (
                <button className={page === i + 1 ? "active" : ""} onClick={() => setPage(i + 1)} key={i}>
                  {i + 1}
                </button>
              ))}
              <button disabled={page >= data.pages} onClick={() => setPage(p => Math.min(data.pages, p + 1))}>Next</button>
            </div>
          )}
        </>
      ) : (
        <div className="empty">
          <h3>No products found</h3>
          <p>No groceries match your current search or filter settings.</p>
          <button className="primary" onClick={resetFilters}>Clear filters</button>
        </div>
      )}
    </section>
  );
}
