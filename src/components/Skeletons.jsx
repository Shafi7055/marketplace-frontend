import React from "react";
import { Leaf } from "lucide-react";

export function InitialLoader() {
  return (
    <div className="initial-loader" role="status" aria-live="polite">
      <div className="loader-badge">
        <Leaf size={30} />
      </div>
      <strong>GreenBasket</strong>
      <span>Preparing fresh groceries…</span>
      <div className="loader-bar"><i /></div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="grid">
      {Array.from({ length: count }).map((_, i) => (
        <div className="product-card skeleton-card" key={i} aria-hidden="true">
          <div className="skeleton skeleton-img" />
          <div className="product-body">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line medium" />
            <div className="skeleton skeleton-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton" aria-hidden="true">
      <div className="stats">
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="skeleton skeleton-stat" key={i} />
        ))}
      </div>
      <div className="skeleton skeleton-table" />
    </div>
  );
}
