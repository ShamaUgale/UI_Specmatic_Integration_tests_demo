/**
 * UNIT TEST: ProductForm Component
 *
 * Validates that the ProductForm submits data matching the "NewProduct" schema
 * from the OpenAPI specification:
 *   { name: string, description: string, price: number, category: string, inStock: boolean }
 *
 * This is critical because if the form sends fields that don't match the contract
 * (e.g., "productName" instead of "name"), the contract test will catch it.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductForm from '../../src/components/ProductForm.jsx';

describe('ProductForm Component', () => {
    it('should render form with all required fields from contract', () => {
        render(<ProductForm onSubmit={() => { }} onCancel={() => { }} />);

        // All fields from NewProduct schema must be present
        expect(screen.getByTestId('product-name-input')).toBeInTheDocument();
        expect(screen.getByTestId('product-description-input')).toBeInTheDocument();
        expect(screen.getByTestId('product-price-input')).toBeInTheDocument();
        expect(screen.getByTestId('product-category-input')).toBeInTheDocument();
        expect(screen.getByTestId('product-instock-input')).toBeInTheDocument();
    });

    it('should show validation errors for empty required fields', async () => {
        render(<ProductForm onSubmit={() => { }} onCancel={() => { }} />);

        const submitBtn = screen.getByTestId('product-submit-btn');
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(screen.getByText('Name is required')).toBeInTheDocument();
            expect(screen.getByText('Description is required')).toBeInTheDocument();
            expect(screen.getByText('Category is required')).toBeInTheDocument();
        });
    });

    it('should submit form data matching the NewProduct contract schema', async () => {
        const onSubmit = vi.fn();
        render(<ProductForm onSubmit={onSubmit} onCancel={() => { }} />);

        // Fill in the form with valid data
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

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith({
                // These field names MUST match the OpenAPI "NewProduct" schema
                name: 'Green Tea Collection',
                description: 'Assorted premium green teas',
                price: 24.99,
                category: 'Beverages',
                inStock: true, // default checked
            });
        });
    });

    it('should pre-fill form when editing an existing product', () => {
        const product = {
            id: 1,
            name: 'Organic Turmeric Powder',
            description: 'Premium quality organic turmeric from Kerala',
            price: 12.99,
            category: 'Spices',
            inStock: true,
        };

        render(<ProductForm product={product} onSubmit={() => { }} onCancel={() => { }} />);

        expect(screen.getByTestId('product-name-input').value).toBe('Organic Turmeric Powder');
        expect(screen.getByTestId('product-price-input').value).toBe('12.99');
        expect(screen.getByTestId('product-category-input').value).toBe('Spices');
        expect(screen.getByText('Update Product')).toBeInTheDocument();
    });

    it('should call onCancel when cancel button is clicked', () => {
        const onCancel = vi.fn();
        render(<ProductForm onSubmit={() => { }} onCancel={onCancel} />);

        fireEvent.click(screen.getByText('Cancel'));
        expect(onCancel).toHaveBeenCalled();
    });
});
