function ProductDetail({ product, onBack, onEdit, onDelete }) {
    if (!product) return null;

    return (
        <div className="product-detail" data-testid="product-detail">
            <button onClick={onBack} className="btn btn-ghost back-btn">
                ← Back to Products
            </button>

            <div className="detail-card">
                <div className="detail-header">
                    <div>
                        <span className="category-tag large">{product.category}</span>
                        <h2 className="detail-name" data-testid="product-detail-name">{product.name}</h2>
                    </div>
                    <span className={`stock-badge large ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
                        {product.inStock ? '✓ In Stock' : '✗ Out of Stock'}
                    </span>
                </div>

                <p className="detail-description" data-testid="product-detail-description">
                    {product.description}
                </p>

                <div className="detail-price-section">
                    <span className="detail-price" data-testid="product-detail-price">
                        ${product.price.toFixed(2)}
                    </span>
                </div>

                <div className="detail-meta">
                    <div className="meta-item">
                        <span className="meta-label">Product ID</span>
                        <span className="meta-value" data-testid="product-detail-id">#{product.id}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-label">Category</span>
                        <span className="meta-value">{product.category}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-label">Availability</span>
                        <span className="meta-value">{product.inStock ? 'Available' : 'Unavailable'}</span>
                    </div>
                </div>

                <div className="detail-actions">
                    <button
                        onClick={() => onEdit(product)}
                        className="btn btn-secondary"
                        data-testid="edit-product-btn"
                    >
                        ✏️ Edit Product
                    </button>
                    <button
                        onClick={() => onDelete(product.id)}
                        className="btn btn-danger"
                        data-testid="delete-product-btn"
                    >
                        🗑️ Delete Product
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;
