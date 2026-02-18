const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../frontend/src/components/ProductForm.jsx');
const content = fs.readFileSync(filePath, 'utf8');

// The bug: Replace the handleSubmit function so it validates but never calls onSubmit()
// This simulates a developer who refactored the form validation logic
// and accidentally removed the actual submission call.
const originalCode = `function handleSubmit(e) {
        e.preventDefault();
        if (!validate()) return;

        onSubmit({
            name: formData.name.trim(),
            description: formData.description.trim(),
            price: parseFloat(formData.price),
            category: formData.category.trim(),
            inStock: formData.inStock,
        });
    }`;

const bugCode = `function handleSubmit(e) {
        e.preventDefault();
        if (!validate()) return;

        // BUG: Developer refactored validation and forgot to call onSubmit()
        console.log('Form validated successfully, data:', formData);
        // TODO: wire up submission after validation refactor
        // onSubmit({
        //     name: formData.name.trim(),
        //     description: formData.description.trim(),
        //     price: parseFloat(formData.price),
        //     category: formData.category.trim(),
        //     inStock: formData.inStock,
        // });
    }`;

if (content.includes(originalCode)) {
    const newContent = content.replace(originalCode, bugCode);
    fs.writeFileSync(filePath, newContent);
    console.log("✅ Bug introduced in ProductForm.jsx — submit button now does nothing!");
} else {
    console.error("❌ Could not find expected handleSubmit code pattern in ProductForm.jsx");
    process.exit(1);
}
