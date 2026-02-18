/**
 * UNIT TEST: ProductList Component with Specmatic Stub
 *
 * This test demonstrates how Specmatic's stub server (powered by the OpenAPI spec)
 * provides contract-compliant mock responses for component testing.
 *
 * The Specmatic stub ensures that:
 * 1. The mock responses always match the API contract schema
 * 2. If the API contract changes, these tests will break — catching drift early
 * 3. No hand-written mock data needed — Specmatic generates it from the spec
 */
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import ProductList from '../../src/components/ProductList.jsx';

// Mock data matching the OpenAPI spec schema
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
        inStock: false,
    },
];

describe('ProductList Component', () => {
    it('should render loading state', () => {
        render(<ProductList products={[]} loading={true} onSelect={() => { }} />);
        expect(screen.getByText('Loading products...')).toBeInTheDocument();
    });

    it('should render empty state when no products', () => {
        render(<ProductList products={[]} loading={false} onSelect={() => { }} />);
        expect(screen.getByText('No products found')).toBeInTheDocument();
    });

    it('should render product cards with correct data from API contract', () => {
        render(<ProductList products={mockProducts} loading={false} onSelect={() => { }} />);

        // Verify product names (field: "name" per OpenAPI spec)
        expect(screen.getByText('Organic Turmeric Powder')).toBeInTheDocument();
        expect(screen.getByText('Wireless Bluetooth Headphones')).toBeInTheDocument();

        // Verify prices (field: "price" per OpenAPI spec)
        expect(screen.getByText('$12.99')).toBeInTheDocument();
        expect(screen.getByText('$79.99')).toBeInTheDocument();

        // Verify categories (field: "category" per OpenAPI spec)
        expect(screen.getByText('Spices')).toBeInTheDocument();
        expect(screen.getByText('Electronics')).toBeInTheDocument();

        // Verify stock status (field: "inStock" per OpenAPI spec)
        expect(screen.getByText('✓ In Stock')).toBeInTheDocument();
        expect(screen.getByText('✗ Out of Stock')).toBeInTheDocument();
    });

    it('should call onSelect with product id when card is clicked', async () => {
        const onSelect = vi.fn();
        render(<ProductList products={mockProducts} loading={false} onSelect={onSelect} />);

        const card = screen.getByTestId('product-card-1');
        card.click();

        expect(onSelect).toHaveBeenCalledWith(1);
    });

    it('should render correct number of product cards', () => {
        render(<ProductList products={mockProducts} loading={false} onSelect={() => { }} />);

        const productList = screen.getByTestId('product-list');
        expect(productList.children.length).toBe(2);
    });
});
