function ProductList({ products, loading, onSelect }) {
    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading products...</p>
            </div>
        );
    }

    if (!products || products.length === 0) {
        return (
            <div className="empty-state">
                <span className="empty-icon">🛒</span>
                <h3>No products found</h3>
                <p>Start by adding your first product!</p>
            </div>
        );
    }

    return (
        <div className="product-grid" data-testid="product-list">
            {products.map((product) => (
                <div
                    key={product.id}
                    className="product-card"
                    onClick={() => onSelect(product.id)}
                    data-testid={`product-card-${product.id}`}
                    role="button"
                    tabIndex={0}
                >
                    <div className="card-header">
                        <span className={`stock-badge ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
                            {product.inStock ? '✓ In Stock' : '✗ Out of Stock'}
                        </span>
                        <span className="category-tag">{product.category}</span>
                    </div>
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-description">{product.description}</p>
                    <div className="card-footer">
                        <span className="product-price">${product.price.toFixed(2)}</span>
                        <span className="view-link">View Details →</span>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ProductList;
