const products = [
    {
        id: 1,
        name: "Organic Turmeric Powder",
        description: "Premium quality organic turmeric from Kerala",
        price: 12.99,
        category: "Spices",
        inStock: true,
    },
    {
        id: 2,
        name: "Wireless Bluetooth Headphones",
        description: "Noise-cancelling over-ear headphones with 30hr battery",
        price: 79.99,
        category: "Electronics",
        inStock: true,
    },
    {
        id: 3,
        name: "The Art of Clean Code",
        description: "A practical guide to writing maintainable software",
        price: 34.99,
        category: "Books",
        inStock: true,
    },
    {
        id: 4,
        name: "Kashmir Saffron Threads",
        description: "Authentic Grade-A saffron threads from Kashmir valley",
        price: 45.00,
        category: "Spices",
        inStock: false,
    },
    {
        id: 5,
        name: "Mechanical Keyboard RGB",
        description: "Hot-swappable mechanical keyboard with customizable RGB",
        price: 129.99,
        category: "Electronics",
        inStock: true,
    },
];

let nextId = 6;

function getAll() {
    return [...products];
}

function getById(id) {
    return products.find((p) => p.id === id) || null;
}

function create(productData) {
    const newProduct = { id: nextId++, ...productData };
    products.push(newProduct);
    return newProduct;
}

function update(id, productData) {
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;
    products[index] = { ...products[index], ...productData, id };
    return products[index];
}

function remove(id) {
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return false;
    products.splice(index, 1);
    return true;
}

module.exports = { getAll, getById, create, update, remove };
