/**
 * UNIT TEST: ProductDetail Component
 *
 * Validates that ProductDetail correctly renders all fields from the
 * Product schema defined in the OpenAPI specification.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ProductDetail from '../../src/components/ProductDetail.jsx';

const mockProduct = {
    id: 1,
    name: 'Organic Turmeric Powder',
    description: 'Premium quality organic turmeric from Kerala',
    price: 12.99,
    category: 'Spices',
    inStock: true,
};

describe('ProductDetail Component', () => {
    it('should render all product fields from the contract schema', () => {
        render(
            <ProductDetail product={mockProduct} onBack={() => { }} onEdit={() => { }} onDelete={() => { }} />
        );

        // Verify all Product schema fields are displayed
        expect(screen.getByTestId('product-detail-name')).toHaveTextContent('Organic Turmeric Powder');
        expect(screen.getByTestId('product-detail-description')).toHaveTextContent(
            'Premium quality organic turmeric from Kerala'
        );
        expect(screen.getByTestId('product-detail-price')).toHaveTextContent('$12.99');
        expect(screen.getByTestId('product-detail-id')).toHaveTextContent('#1');
    });

    it('should show "In Stock" for inStock: true', () => {
        render(
            <ProductDetail product={mockProduct} onBack={() => { }} onEdit={() => { }} onDelete={() => { }} />
        );
        expect(screen.getByText('✓ In Stock')).toBeInTheDocument();
        expect(screen.getByText('Available')).toBeInTheDocument();
    });

    it('should show "Out of Stock" for inStock: false', () => {
        const outOfStockProduct = { ...mockProduct, inStock: false };
        render(
            <ProductDetail product={outOfStockProduct} onBack={() => { }} onEdit={() => { }} onDelete={() => { }} />
        );
        expect(screen.getByText('✗ Out of Stock')).toBeInTheDocument();
        expect(screen.getByText('Unavailable')).toBeInTheDocument();
    });

    it('should call onEdit with product when edit button is clicked', () => {
        const onEdit = vi.fn();
        render(
            <ProductDetail product={mockProduct} onBack={() => { }} onEdit={onEdit} onDelete={() => { }} />
        );

        fireEvent.click(screen.getByTestId('edit-product-btn'));
        expect(onEdit).toHaveBeenCalledWith(mockProduct);
    });

    it('should call onDelete with product id when delete button is clicked', () => {
        const onDelete = vi.fn();
        render(
            <ProductDetail product={mockProduct} onBack={() => { }} onEdit={() => { }} onDelete={onDelete} />
        );

        fireEvent.click(screen.getByTestId('delete-product-btn'));
        expect(onDelete).toHaveBeenCalledWith(1);
    });

    it('should return null when product is null', () => {
        const { container } = render(
            <ProductDetail product={null} onBack={() => { }} onEdit={() => { }} onDelete={() => { }} />
        );
        expect(container.firstChild).toBeNull();
    });
});
