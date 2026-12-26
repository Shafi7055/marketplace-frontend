import React from "react";
import { Leaf } from "lucide-react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Something went wrong." };
  }

  componentDidCatch(error) {
    console.error("GreenBasket UI error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="error-page">
          <div className="error-card">
            <div className="brand" style={{ justifyContent: "center" }}><Leaf /> GreenBasket</div>
            <h1>Unexpected error</h1>
            <p>{this.state.message}</p>
            <div className="error-actions">
              <button className="primary" onClick={() => window.location.assign("/")}>Go to homepage</button>
              <button className="outline-btn" onClick={() => window.location.reload()}>Reload page</button>
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}
