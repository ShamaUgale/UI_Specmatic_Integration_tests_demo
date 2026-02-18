import { useState, useEffect } from 'react';
import ProductList from './components/ProductList.jsx';
import ProductDetail from './components/ProductDetail.jsx';
import ProductForm from './components/ProductForm.jsx';
import productApi from './services/api.js';
import './App.css';

function App() {
    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    async function loadProducts() {
        try {
            setLoading(true);
            setError(null);
            const data = await productApi.getAll();
            setProducts(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleSelectProduct(id) {
        try {
            const product = await productApi.getById(id);
            setSelectedProduct(product);
            setShowForm(false);
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleCreateProduct(productData) {
        try {
            await productApi.create(productData);
            await loadProducts();
            setShowForm(false);
            setNotification({ type: 'success', message: 'Product created successfully!' });
        } catch (err) {
            setNotification({ type: 'error', message: err.message });
        }
    }

    async function handleUpdateProduct(productData) {
        try {
            await productApi.update(editProduct.id, productData);
            await loadProducts();
            setEditProduct(null);
            setShowForm(false);
            setSelectedProduct(null);
            setNotification({ type: 'success', message: 'Product updated successfully!' });
        } catch (err) {
            setNotification({ type: 'error', message: err.message });
        }
    }

    async function handleDeleteProduct(id) {
        try {
            await productApi.delete(id);
            await loadProducts();
            setSelectedProduct(null);
            setNotification({ type: 'success', message: 'Product deleted successfully!' });
        } catch (err) {
            setNotification({ type: 'error', message: err.message });
        }
    }

    function handleEdit(product) {
        setEditProduct(product);
        setShowForm(true);
        setSelectedProduct(null);
    }

    function handleBack() {
        setSelectedProduct(null);
        setShowForm(false);
        setEditProduct(null);
    }

    return (
        <div className="app">
            <header className="app-header">
                <div className="header-content">
                    <div className="logo">
                        <span className="logo-icon">📦</span>
                        <h1>Product Catalog</h1>
                    </div>
                    <p className="subtitle">Contract-Driven Testing Demo with Specmatic</p>
                </div>
            </header>

            {notification && (
                <div className={`notification notification-${notification.type}`}>
                    <span>{notification.message}</span>
                    <button onClick={() => setNotification(null)} className="notification-close">×</button>
                </div>
            )}

            <main className="app-main">
                {error && (
                    <div className="error-banner">
                        <span>⚠️ {error}</span>
                        <button onClick={loadProducts} className="retry-btn">Retry</button>
                    </div>
                )}

                {showForm ? (
                    <ProductForm
                        product={editProduct}
                        onSubmit={editProduct ? handleUpdateProduct : handleCreateProduct}
                        onCancel={handleBack}
                    />
                ) : selectedProduct ? (
                    <ProductDetail
                        product={selectedProduct}
                        onBack={handleBack}
                        onEdit={handleEdit}
                        onDelete={handleDeleteProduct}
                    />
                ) : (
                    <>
                        <div className="actions-bar">
                            <h2 className="section-title">All Products</h2>
                            <button
                                onClick={() => { setShowForm(true); setEditProduct(null); }}
                                className="btn btn-primary"
                                id="add-product-btn"
                            >
                                + Add Product
                            </button>
                        </div>
                        <ProductList
                            products={products}
                            loading={loading}
                            onSelect={handleSelectProduct}
                        />
                    </>
                )}
            </main>

            <footer className="app-footer">
                <p>Built for demonstrating UI Contract-Driven Testing with <strong>Specmatic</strong></p>
            </footer>
        </div>
    );
}

export default App;
