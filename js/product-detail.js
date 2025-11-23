// Script for product detail page
// Products are loaded from products.js

// Ensure products are available
if (typeof products === 'undefined') {
    console.error('Products data not loaded. Please ensure products.js is loaded before product-detail.js');
    Toast.error('Failed to load products. Please refresh the page.');
}

// Retrieve cart from localStorage with validation
let cart = validateCart(Storage.get('cart', []));
const cartCount = document.querySelector('.cart-count');
const productDetails = document.getElementById('productDetails');
const breadcrumb = document.getElementById('breadcrumb');
const categoryName = document.getElementById('categoryName');
const productName = document.getElementById('productName');
const fallbackImage = 'https://via.placeholder.com/400';

// Update cart count
function updateCartCount() {
    try {
        cart = validateCart(cart);
        const totalItems = cart.reduce((total, item) => total + (item.quantity || 0), 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
        }
        Storage.set('cart', cart);
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

// Add to cart function with error handling
function addToCart(product) {
    if (!product || !product.id) {
        Toast.error('Invalid product. Please try again.');
        return;
    }

    try {
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            const newItem = {
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image || fallbackImage,
                quantity: 1
            };
            if (!validateCartItem(newItem)) {
                Toast.error('Invalid product data. Please try again.');
                return;
            }
            cart.push(newItem);
        }
        updateCartCount();
        Toast.success(`${escapeHtml(product.name)} added to cart!`);
    } catch (error) {
        console.error('Error adding to cart:', error);
        Toast.error('Failed to add item to cart. Please try again.');
    }
}

// Generate star rating
function generateStarRating(rating) {
    let stars = '';
    const numRating = parseFloat(rating) || 0;
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(numRating)) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === Math.ceil(numRating) && numRating % 1 !== 0) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

// Initialize product details
document.addEventListener('DOMContentLoaded', function() {
    if (typeof products === 'undefined') {
        Toast.error('Products failed to load. Please refresh the page.');
        if (productDetails) {
            productDetails.innerHTML = '<p style="color: #dc2626;">Failed to load product data. Please refresh the page.</p>';
        }
        return;
    }

    updateCartCount();

    // Get product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));

    if (!productId || isNaN(productId)) {
        if (productDetails) {
            productDetails.innerHTML = '<p style="color: #dc2626;">Invalid product ID.</p>';
        }
        return;
    }

    // Find the product
    const product = products.find(p => p.id === productId);

    if (product) {
        try {
            // Update breadcrumb
            if (categoryName) categoryName.textContent = escapeHtml(product.category);
            if (productName) productName.textContent = escapeHtml(product.name);

            // Render product details with XSS protection
            if (productDetails) {
                const productNameEscaped = escapeHtml(product.name);
                const productImageEscaped = escapeHtml(product.image || fallbackImage);
                const productDescriptionEscaped = escapeHtml(product.description || 'No description available.');
                const productPrice = product.price.toFixed(2);
                const productReviews = product.reviews.toLocaleString();
                const stars = generateStarRating(product.rating);
                const primeBadge = product.shipping === 'prime' ? '<div class="prime-badge">Prime</div>' : '';
                const shippingText = product.shipping === 'prime' || product.shipping === 'free' 
                    ? 'FREE delivery' 
                    : 'Shipping: $5.99';

                productDetails.innerHTML = `
                    <div class="product-image">
                        <img src="${productImageEscaped}" alt="${productNameEscaped}" loading="lazy" onerror="this.src='${fallbackImage}'">
                    </div>
                    <div class="product-info">
                        <h2>${productNameEscaped}</h2>
                        <div class="product-rating">
                            ${stars}
                            <span>${productReviews} reviews</span>
                        </div>
                        <div class="product-price">$${productPrice}</div>
                        ${primeBadge}
                        <div class="product-shipping">${shippingText}</div>
                        <div class="product-description">${productDescriptionEscaped}</div>
                        <button class="add-to-cart" data-id="${product.id}" aria-label="Add ${productNameEscaped} to cart">Add to Cart</button>
                    </div>
                `;

                // Add event listener to Add to Cart button
                const addToCartBtn = productDetails.querySelector('.add-to-cart');
                if (addToCartBtn) {
                    addToCartBtn.addEventListener('click', function() {
                        addToCart(product);
                    });
                }
            }
        } catch (error) {
            console.error('Error rendering product:', error);
            Toast.error('Failed to display product. Please try again.');
            if (productDetails) {
                productDetails.innerHTML = '<p style="color: #dc2626;">Error loading product details.</p>';
            }
        }
    } else {
        if (productDetails) {
            productDetails.innerHTML = '<p style="color: #dc2626;">Product not found.</p>';
        }
        Toast.error('Product not found.');
    }
});

