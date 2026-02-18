const API_BASE = import.meta.env.VITE_API_BASE || '/api';

class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

async function request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
        },
        ...options,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new ApiError(error.message || 'Request failed', response.status);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

export const productApi = {
    getAll: () => request('/products'),

    getById: (id) => request(`/products/${id}`),

    create: (product) =>
        request('/products', {
            method: 'POST',
            body: JSON.stringify({
                name: product.name,
                description: product.description,
                price: product.price,
                category: product.category,
                inStock: product.inStock,
            }),
        }),

    update: (id, product) =>
        request(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify({
                name: product.name,
                description: product.description,
                price: product.price,
                category: product.category,
                inStock: product.inStock,
            }),
        }),

    delete: (id) =>
        request(`/products/${id}`, {
            method: 'DELETE',
        }),
};

export { ApiError };
export default productApi;
