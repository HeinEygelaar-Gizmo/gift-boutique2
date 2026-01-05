let currentCategory = '';
let currentProductId = null;
let deleteCallback = null;

// Load products when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Load first category
    const firstTab = document.querySelector('.tab-button.active');
    if (firstTab) {
        const category = firstTab.textContent.trim().replace(/\s*\S+\s*/, '').trim();
        switchTab(category);
    }
});

// Switch between category tabs
function switchTab(category) {
    // Update tab buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.includes(category)) {
            btn.classList.add('active');
        }
    });

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(category).classList.add('active');

    // Load products for this category
    loadProducts(category);
}

// Load products from server
async function loadProducts(category) {
    currentCategory = category;
    const container = document.getElementById(`${category}-products`);

    try {
        const response = await fetch(`/api/products/${category}`);
        const products = await response.json();

        if (products.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>No products yet</h3>
                    <p>Click "Add New Product" to get started</p>
                </div>
            `;
            return;
        }

        container.innerHTML = products.map(product => createProductCard(product, category)).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Error loading products</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

// Format price with ZAR currency symbol and 2 decimal places
function formatPrice(price) {
    if (!price) return 'R0.00';

    let priceStr = price.toString().trim();

    // Remove R symbol if present
    if (priceStr.startsWith('R')) {
        priceStr = priceStr.substring(1).trim();
    }

    // Parse to number and format with 2 decimal places
    const priceNum = parseFloat(priceStr);

    // Check if valid number
    if (isNaN(priceNum)) {
        return 'R0.00';
    }

    // Format with 2 decimal places and add R symbol
    return 'R' + priceNum.toFixed(2);
}

// Create product card HTML
function createProductCard(product, category) {
    const imageUrl = product.image
        ? `/static/uploads/${product.image}`
        : null;

    const productId = `product-${product.id}`;

    return `
        <div class="product-card">
            <div class="product-image" id="${productId}" ${imageUrl ? `ondblclick="openLightbox('${imageUrl}', '${escapeHtml(product.name)}');"` : ''}>
                ${imageUrl
                    ? `<img src="${imageUrl}" alt="${product.name}">`
                    : `<div class="no-image"><i class="fas fa-image"></i></div>`
                }
            </div>
            <div class="product-details">
                <div class="product-name">${escapeHtml(product.name)}</div>
                <div class="product-price">${formatPrice(product.price)}</div>
                <div class="product-description">${escapeHtml(product.description || 'No description')}</div>
                ${IS_ADMIN ? `
                <div class="product-actions">
                    <button class="btn btn-success" onclick="editProduct('${category}', '${product.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger" onclick="showDeleteConfirmation('${category}', '${product.id}', '${escapeHtml(product.name)}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show modal for adding new product
function showAddProductModal(category) {
    currentCategory = category;
    currentProductId = null;

    document.getElementById('modalTitle').textContent = 'Add New Product';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productCategory').value = category;

    // Reset image preview
    document.getElementById('previewImg').style.display = 'none';
    document.getElementById('uploadPlaceholder').style.display = 'block';
    document.getElementById('deleteImageBtn').style.display = 'none';

    document.getElementById('productModal').style.display = 'block';
}

// Edit existing product
async function editProduct(category, productId) {
    currentCategory = category;
    currentProductId = productId;

    try {
        const response = await fetch(`/api/products/${category}`);
        const products = await response.json();
        const product = products.find(p => p.id === productId);

        if (!product) {
            alert('Product not found');
            return;
        }

        document.getElementById('modalTitle').textContent = 'Edit Product';
        document.getElementById('productId').value = productId;
        document.getElementById('productCategory').value = category;
        document.getElementById('productName').value = product.name;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productDescription').value = product.description || '';

        // Handle image preview
        const previewImg = document.getElementById('previewImg');
        const uploadPlaceholder = document.getElementById('uploadPlaceholder');
        const deleteImageBtn = document.getElementById('deleteImageBtn');

        if (product.image) {
            previewImg.src = `/static/uploads/${product.image}`;
            previewImg.style.display = 'block';
            uploadPlaceholder.style.display = 'none';
            deleteImageBtn.style.display = 'block';
        } else {
            previewImg.style.display = 'none';
            uploadPlaceholder.style.display = 'block';
            deleteImageBtn.style.display = 'none';
        }

        document.getElementById('productModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading product:', error);
        alert('Error loading product: ' + error.message);
    }
}

// Preview image before upload
function previewImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewImg = document.getElementById('previewImg');
            const uploadPlaceholder = document.getElementById('uploadPlaceholder');

            previewImg.src = e.target.result;
            previewImg.style.display = 'block';
            uploadPlaceholder.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }
}

// Delete current product image
async function deleteCurrentImage() {
    if (!currentProductId) {
        // If adding new product, just clear the preview
        document.getElementById('productImage').value = '';
        document.getElementById('previewImg').style.display = 'none';
        document.getElementById('uploadPlaceholder').style.display = 'block';
        document.getElementById('deleteImageBtn').style.display = 'none';
        return;
    }

    if (!confirm('Are you sure you want to delete this image?')) {
        return;
    }

    try {
        const response = await fetch(`/api/products/${currentCategory}/${currentProductId}/delete-image`, {
            method: 'POST'
        });

        if (response.ok) {
            document.getElementById('previewImg').style.display = 'none';
            document.getElementById('uploadPlaceholder').style.display = 'block';
            document.getElementById('deleteImageBtn').style.display = 'none';
            document.getElementById('productImage').value = '';
        } else {
            alert('Error deleting image');
        }
    } catch (error) {
        console.error('Error deleting image:', error);
        alert('Error deleting image: ' + error.message);
    }
}

// Handle form submission
document.getElementById('productForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const formData = new FormData(this);
    const category = document.getElementById('productCategory').value;
    const productId = document.getElementById('productId').value;

    try {
        let url, method;
        if (productId) {
            // Update existing product
            url = `/api/products/${category}/${productId}`;
            method = 'PUT';
        } else {
            // Add new product
            url = `/api/products/${category}`;
            method = 'POST';
        }

        const response = await fetch(url, {
            method: method,
            body: formData
        });

        if (response.ok) {
            closeModal();
            loadProducts(category);
        } else {
            const error = await response.json();
            alert('Error saving product: ' + (error.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error saving product:', error);
        alert('Error saving product: ' + error.message);
    }
});

// Show delete confirmation modal
function showDeleteConfirmation(category, productId, productName) {
    const confirmMessage = document.getElementById('confirmMessage');
    confirmMessage.textContent = `Are you sure you want to delete "${productName}"? This action cannot be undone.`;

    deleteCallback = () => deleteProduct(category, productId);
    document.getElementById('confirmModal').style.display = 'block';
}

// Confirm and execute deletion
function confirmDelete() {
    if (deleteCallback) {
        deleteCallback();
        deleteCallback = null;
    }
    closeConfirmModal();
}

// Delete product
async function deleteProduct(category, productId) {
    try {
        const response = await fetch(`/api/products/${category}/${productId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadProducts(category);
        } else {
            const error = await response.json();
            alert('Error deleting product: ' + (error.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error deleting product: ' + error.message);
    }
}

// Close main modal
function closeModal() {
    document.getElementById('productModal').style.display = 'none';
    document.getElementById('productForm').reset();
    currentProductId = null;
}

// Close confirmation modal
function closeConfirmModal() {
    document.getElementById('confirmModal').style.display = 'none';
    deleteCallback = null;
}

// Close modal when clicking outside
window.onclick = function(event) {
    const productModal = document.getElementById('productModal');
    const confirmModal = document.getElementById('confirmModal');

    if (event.target === productModal) {
        closeModal();
    }
    if (event.target === confirmModal) {
        closeConfirmModal();
    }
};

// Make image preview area clickable
document.getElementById('imagePreview').addEventListener('click', function() {
    document.getElementById('productImage').click();
});

// Image Lightbox Functions
function openLightbox(imageUrl, productName) {
    const lightbox = document.getElementById('imageLightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');

    lightboxImage.src = imageUrl;
    lightboxCaption.textContent = productName;
    lightbox.style.display = 'block';

    // Prevent body scrolling when lightbox is open
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const lightbox = document.getElementById('imageLightbox');
    lightbox.style.display = 'none';

    // Restore body scrolling
    document.body.style.overflow = 'auto';
}

// Close lightbox when clicking outside the image
document.getElementById('imageLightbox').addEventListener('click', function(e) {
    if (e.target === this) {
        closeLightbox();
    }
});

// Close lightbox with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeLightbox();
    }
});
