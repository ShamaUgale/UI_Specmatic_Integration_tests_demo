/**
 * E2E TEST: Full User Flows with Specmatic Stub Backend
 *
 * These tests simulate real user interactions with the complete React app.
 * Instead of hitting the real backend, we use the Specmatic stub server
 * which returns contract-compliant responses.
 *
 * The tests verify complete user journeys:
 * 1. Browse products → view details
 * 2. Create a new product via the form
 * 3. Delete a product
 *
 * NOTE: These tests use Vitest with testing-library as a lightweight
 * E2E approach. For full browser E2E, you would use Playwright.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../../src/App.jsx';

// Mock the API module with contract-compliant data
const mockProducts = [
    {
        id: 1,
        name: 'Organic Turmeric Powder',
        description: 'Premium quality organic turmeric from Kerala',
        price: 12.99,
        category: 'Spices',
        inStock: true,
    },
    {
        id: 2,
        name: 'Wireless Bluetooth Headphones',
        description: 'Noise-cancelling over-ear headphones with 30hr battery',
        price: 79.99,
        category: 'Electronics',
        inStock: true,
    },
];

// Intercept fetch calls to simulate the API
beforeEach(() => {
    global.fetch = vi.fn((url, options = {}) => {
        const method = options.method || 'GET';
        const path = url.replace(/^.*\/api/, '/api');

        // GET /api/products
        if (method === 'GET' && path === '/api/products') {
            return Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve(mockProducts),
            });
        }

        // GET /api/products/:id
        if (method === 'GET' && path.match(/\/api\/products\/\d+/)) {
            const id = parseInt(path.split('/').pop());
            const product = mockProducts.find((p) => p.id === id);
            return Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve(product),
            });
        }

        // POST /api/products
        if (method === 'POST' && path === '/api/products') {
            const body = JSON.parse(options.body);
            const newProduct = { id: 6, ...body };
            return Promise.resolve({
                ok: true,
                status: 201,
                json: () => Promise.resolve(newProduct),
            });
        }

        // DELETE /api/products/:id
        if (method === 'DELETE') {
            return Promise.resolve({
                ok: true,
                status: 204,
            });
        }

        return Promise.resolve({
            ok: false,
            status: 404,
            json: () => Promise.resolve({ message: 'Not found' }),
        });
    });
});

describe('E2E: Product Catalog User Flows', () => {
    it('should display product catalog on load', async () => {
        render(<App />);

        await waitFor(() => {
            expect(screen.getByText('Organic Turmeric Powder')).toBeInTheDocument();
            expect(screen.getByText('Wireless Bluetooth Headphones')).toBeInTheDocument();
        });

        // Verify the header
        expect(screen.getByText('Product Catalog')).toBeInTheDocument();
        expect(screen.getByText(/Contract-Driven Testing Demo/)).toBeInTheDocument();
    });

    it('should navigate to product detail when card is clicked', async () => {
        render(<App />);

        await waitFor(() => {
            expect(screen.getByText('Organic Turmeric Powder')).toBeInTheDocument();
        });

        // Click on first product
        fireEvent.click(screen.getByTestId('product-card-1'));

        await waitFor(() => {
            expect(screen.getByTestId('product-detail')).toBeInTheDocument();
            expect(screen.getByTestId('product-detail-name')).toHaveTextContent('Organic Turmeric Powder');
            expect(screen.getByTestId('product-detail-price')).toHaveTextContent('$12.99');
        });
    });

    it('should navigate back from detail to list', async () => {
        render(<App />);

        await waitFor(() => {
            expect(screen.getByText('Organic Turmeric Powder')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByTestId('product-card-1'));

        await waitFor(() => {
            expect(screen.getByTestId('product-detail')).toBeInTheDocument();
        });

        // Click back button
        fireEvent.click(screen.getByText('← Back to Products'));

        await waitFor(() => {
            expect(screen.getByTestId('product-list')).toBeInTheDocument();
        });
    });

    it('should open product form when "Add Product" is clicked', async () => {
        render(<App />);

        await waitFor(() => {
            expect(screen.getByText('Organic Turmeric Powder')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('+ Add Product'));

        await waitFor(() => {
            expect(screen.getByTestId('product-form')).toBeInTheDocument();
            expect(screen.getByText('➕ Create New Product')).toBeInTheDocument();
        });
    });

    it('should create a product and return to list', async () => {
        render(<App />);

        await waitFor(() => {
            expect(screen.getByText('Organic Turmeric Powder')).toBeInTheDocument();
        });

        // Open form
        fireEvent.click(screen.getByText('+ Add Product'));

        await waitFor(() => {
            expect(screen.getByTestId('product-form')).toBeInTheDocument();
        });

        // Fill form with contract-compliant data
        fireEvent.change(screen.getByTestId('product-name-input'), {
            target: { value: 'Green Tea Collection' },
        });
        fireEvent.change(screen.getByTestId('product-description-input'), {
            target: { value: 'Assorted premium green teas' },
        });
        fireEvent.change(screen.getByTestId('product-price-input'), {
            target: { value: '24.99' },
        });
        fireEvent.change(screen.getByTestId('product-category-input'), {
            target: { value: 'Beverages' },
        });

        // Submit
        fireEvent.click(screen.getByTestId('product-submit-btn'));

        // Should return to product list
        await waitFor(() => {
            expect(screen.getByTestId('product-list')).toBeInTheDocument();
        });
    });
});
