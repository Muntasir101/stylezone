// Main script for shop.html - Product Search Page
// Products are loaded from products.js

// Ensure products are available
if (typeof products === 'undefined') {
    console.error('Products data not loaded. Please ensure products.js is loaded before script.js');
    Toast.error('Failed to load products. Please refresh the page.');
}

// Cart functionality with error handling
let cart = validateCart(Storage.get('cart', []));
const cartCount = document.querySelector('.cart-count');
const cartIcon = document.getElementById('cartIcon');
const cartModal = document.getElementById('cartModal');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const closeCart = document.querySelector('.close-cart');
const checkoutBtn = document.querySelector('.checkout-btn');
const fallbackImage = 'https://via.placeholder.com/150';

// Toggle cart modal
if (cartIcon && cartModal) {
    cartIcon.addEventListener('click', function(e) {
        e.preventDefault();
        cartModal.style.display = cartModal.style.display === 'block' ? 'none' : 'block';
        if (cartModal.style.display === 'block') {
            const firstFocusable = cartModal.querySelector('button, input');
            if (firstFocusable) firstFocusable.focus();
        }
    });
}

// Close cart modal
if (closeCart) {
    closeCart.addEventListener('click', function() {
        cartModal.style.display = 'none';
    });
}

// Close cart modal when clicking outside
document.addEventListener('click', function(e) {
    if (cartIcon && cartModal && !cartIcon.contains(e.target) && !cartModal.contains(e.target)) {
        cartModal.style.display = 'none';
    }
});

// Close cart modal with ESC key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && cartModal && cartModal.style.display === 'block') {
        cartModal.style.display = 'none';
    }
});

// Focus trapping in cart modal
if (cartModal) {
    cartModal.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            const focusableElements = cartModal.querySelectorAll('button, input');
            if (focusableElements.length === 0) return;
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            if (e.shiftKey && document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            } else if (!e.shiftKey && document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    });
}

// Checkout button
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function() {
        if (cart.length === 0) {
            Toast.info('Your cart is empty!');
        } else {
            window.location.href = 'checkout.html';
        }
    });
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
        updateCart();
        cartCount.classList.add('cart-animation');
        setTimeout(() => {
            cartCount.classList.remove('cart-animation');
        }, 500);
        Toast.success(`${escapeHtml(product.name)} added to cart!`);
    } catch (error) {
        console.error('Error adding to cart:', error);
        Toast.error('Failed to add item to cart. Please try again.');
    }
}

// Update cart UI with error handling
function updateCart() {
    try {
        cart = validateCart(cart);
        const totalItems = cart.reduce((total, item) => total + (item.quantity || 0), 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
        }

        if (!cartItems) return;

        if (cart.length === 0) {
            cartItems.innerHTML = '<div class="empty-cart-message">Your cart is empty</div>';
        } else {
            cartItems.innerHTML = '';
            cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                
                // Use safe HTML insertion for product names (from our trusted data)
                const itemName = escapeHtml(item.name);
                const itemImage = escapeHtml(item.image || fallbackImage);
                const itemPrice = item.price.toFixed(2);
                const itemId = item.id;
                const itemQuantity = item.quantity;
                
                cartItem.innerHTML = `
                    <img src="${itemImage}" alt="${itemName}" class="cart-item-image" onerror="this.src='${fallbackImage}'">
                    <div class="cart-item-details">
                        <div class="cart-item-name">${itemName}</div>
                        <div class="cart-item-price">$${itemPrice} x 
                            <input type="number" min="1" value="${itemQuantity}" data-id="${itemId}" class="cart-item-quantity">
                        </div>
                        <button class="remove-item" data-id="${itemId}" aria-label="Remove ${itemName} from cart">Remove</button>
                    </div>
                `;
                cartItems.appendChild(cartItem);
            });

            document.querySelectorAll('.cart-item-quantity').forEach(input => {
                input.addEventListener('change', function() {
                    const id = parseInt(this.dataset.id);
                    const newQuantity = parseInt(this.value);
                    const item = cart.find(item => item.id === id);
                    if (item && newQuantity >= 1) {
                        item.quantity = newQuantity;
                        updateCart();
                    } else if (newQuantity < 1) {
                        this.value = item.quantity;
                        Toast.info('Quantity must be at least 1');
                    }
                });
            });

            document.querySelectorAll('.remove-item').forEach(button => {
                button.addEventListener('click', function() {
                    const id = parseInt(this.dataset.id);
                    cart = cart.filter(item => item.id !== id);
                    updateCart();
                    Toast.info('Item removed from cart');
                });
            });
        }

        const total = cart.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0);
        if (cartTotal) {
            cartTotal.textContent = `Total: $${total.toFixed(2)}`;
        }
        
        Storage.set('cart', cart);
    } catch (error) {
        console.error('Error updating cart:', error);
        Toast.error('Failed to update cart. Please refresh the page.');
    }
}

// Pagination settings
const itemsPerPage = 12;
let currentPage = 1;
let filteredProducts = typeof products !== 'undefined' ? [...products] : [];
let searchQuery = '';

// Debounce function for search
function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    if (typeof products === 'undefined') {
        Toast.error('Products failed to load. Please refresh the page.');
        return;
    }

    updateCart(); // Initialize cart from localStorage

    // Handle URL parameters (for category and search filters from home page)
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    const searchParam = urlParams.get('search');
    
    if (categoryParam) {
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.value = categoryParam;
        }
    }
    
    if (searchParam) {
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.value = decodeURIComponent(searchParam);
            searchQuery = decodeURIComponent(searchParam).toLowerCase();
        }
    }

    // Add event listeners to filters and sort
    const categoryFilter = document.getElementById('categoryFilter');
    const priceFilter = document.getElementById('priceFilter');
    const ratingFilter = document.getElementById('ratingFilter');
    const shippingFilter = document.getElementById('shippingFilter');
    const sortOption = document.getElementById('sortOption');
    const resetFilters = document.getElementById('resetFilters');
    const searchInput = document.querySelector('.search-input');
    const searchButton = document.querySelector('.search-button');

    if (categoryFilter) categoryFilter.addEventListener('change', updateResults);
    if (priceFilter) priceFilter.addEventListener('change', updateResults);
    if (ratingFilter) ratingFilter.addEventListener('change', updateResults);
    if (shippingFilter) shippingFilter.addEventListener('change', updateResults);
    if (sortOption) sortOption.addEventListener('change', updateResults);
    
    if (resetFilters) {
        resetFilters.addEventListener('click', function() {
            if (categoryFilter) categoryFilter.value = '';
            if (priceFilter) priceFilter.value = '';
            if (ratingFilter) ratingFilter.value = '';
            if (shippingFilter) shippingFilter.value = '';
            if (sortOption) sortOption.value = 'featured';
            if (searchInput) searchInput.value = '';
            searchQuery = '';
            updateResults();
        });
    }

    // Search functionality
    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        searchInput.addEventListener('input', debounce(performSearch, 300));
    }

    // Pagination buttons
    const pagination = document.getElementById('pagination');
    if (pagination) {
        pagination.addEventListener('click', function(e) {
            if (e.target.classList.contains('pagination-button') && !e.target.disabled) {
                const page = e.target.dataset.page;
                if (page === 'prev') {
                    currentPage = Math.max(1, currentPage - 1);
                } else if (page === 'next') {
                    currentPage = Math.min(Math.ceil(filteredProducts.length / itemsPerPage), currentPage + 1);
                } else {
                    currentPage = parseInt(page) || 1;
                }
                renderProducts();
                renderPagination();
            }
        });
    }

    // Initial render
    updateResults();
});

function performSearch() {
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchQuery = searchInput.value.trim().toLowerCase();
        updateResults();
    }
}

function updateResults() {
    if (typeof products === 'undefined') return;
    
    currentPage = 1;
    const resultsContainer = document.getElementById('productResults');
    if (!resultsContainer) return;
    
    resultsContainer.innerHTML = '<div class="loading">Loading...</div>';

    setTimeout(() => {
        try {
            const category = document.getElementById('categoryFilter')?.value || '';
            const price = document.getElementById('priceFilter')?.value || '';
            const rating = document.getElementById('ratingFilter')?.value || '';
            const shipping = document.getElementById('shippingFilter')?.value || '';
            const sort = document.getElementById('sortOption')?.value || 'featured';

            filteredProducts = products.filter(product => {
                if (searchQuery && !product.name.toLowerCase().includes(searchQuery)) {
                    return false;
                }
                if (category && product.category !== category) {
                    return false;
                }
                if (price) {
                    const [min, max] = price.split('-').map(Number);
                    if (max) {
                        if (product.price < min || product.price > max) return false;
                    } else if (product.price < min) {
                        return false;
                    }
                }
                if (rating && product.rating < parseFloat(rating)) {
                    return false;
                }
                if (shipping && product.shipping !== shipping) {
                    return false;
                }
                return true;
            });

            filteredProducts.sort((a, b) => {
                if (sort === 'priceAsc') {
                    return a.price - b.price;
                } else if (sort === 'priceDesc') {
                    return b.price - a.price;
                } else if (sort === 'nameAsc') {
                    return a.name.localeCompare(b.name);
                }
                return 0;
            });

            renderProducts();
            renderPagination();
        } catch (error) {
            console.error('Error filtering products:', error);
            Toast.error('Failed to filter products. Please try again.');
        }
    }, 500);
}

function renderProducts() {
    const resultsContainer = document.getElementById('productResults');
    const resultsCount = document.querySelector('.results-count');
    if (!resultsContainer) return;

    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedProducts = filteredProducts.slice(start, end);

    if (filteredProducts.length === 0) {
        if (resultsCount) resultsCount.textContent = 'No results found';
        resultsContainer.innerHTML = '<p style="text-align: center; color: #6b7280;">No products match your filters.</p>';
        const pagination = document.getElementById('pagination');
        if (pagination) pagination.innerHTML = '';
        return;
    } else {
        if (resultsCount) {
            resultsCount.textContent = `${start + 1}-${Math.min(end, filteredProducts.length)} of ${filteredProducts.length} results`;
        }
    }

    resultsContainer.innerHTML = '';

    paginatedProducts.forEach(product => {
        try {
            const stars = generateStarRating(product.rating);
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            
            const productName = escapeHtml(product.name);
            const productImage = escapeHtml(product.image || fallbackImage);
            const productPrice = product.price.toFixed(2);
            const productId = product.id;
            const productReviews = product.reviews.toLocaleString();
            const primeBadge = product.shipping === 'prime' ? '<div class="prime-badge">Prime</div>' : '';
            const shippingText = product.shipping === 'prime' || product.shipping === 'free' 
                ? 'FREE delivery' 
                : 'Shipping: $5.99';
            
            productCard.innerHTML = `
                <a href="product.html?id=${productId}" class="product-image">
                    <img src="${productImage}" alt="${productName}" loading="lazy" onerror="this.src='${fallbackImage}'">
                </a>
                <div class="product-info">
                    <a href="product.html?id=${productId}" class="product-name">${productName}</a>
                    <div class="product-rating">
                        ${stars}
                        <span>${productReviews}</span>
                    </div>
                    <div class="product-price">$${productPrice}</div>
                    ${primeBadge}
                    <div class="product-shipping">${shippingText}</div>
                    <button class="add-to-cart" data-id="${productId}" aria-label="Add ${productName} to cart">Add to Cart</button>
                </div>
            `;
            resultsContainer.appendChild(productCard);

            const addButton = productCard.querySelector('.add-to-cart');
            if (addButton) {
                addButton.addEventListener('click', function() {
                    addToCart(product);
                });
            }
        } catch (error) {
            console.error('Error rendering product:', error);
        }
    });
}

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

function renderPagination() {
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer) return;

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

    paginationContainer.innerHTML = '';

    paginationContainer.innerHTML += `
        <button class="pagination-button" data-page="prev" ${currentPage === 1 ? 'disabled' : ''} aria-label="Previous page">
            <i class="fas fa-chevron-left"></i> Previous
        </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
        paginationContainer.innerHTML += `
            <button class="pagination-button" data-page="${i}" ${i === currentPage ? 'disabled' : ''} aria-label="Page ${i}">${i}</button>
        `;
    }

    paginationContainer.innerHTML += `
        <button class="pagination-button" data-page="next" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Next page">
            Next <i class="fas fa-chevron-right"></i>
        </button>
    `;
}
