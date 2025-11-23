// Script for index page (home page)

// Ensure products are available
if (typeof products === 'undefined') {
    console.error('Products data not loaded. Please ensure products.js is loaded before index.js');
    Toast.error('Failed to load products. Please refresh the page.');
}

// Cart functionality
let cart = validateCart(Storage.get('cart', []));
const cartCount = document.querySelector('.cart-count');
const fallbackImage = 'https://via.placeholder.com/150';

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

// Hero carousel functionality
let currentSlide = 0;
const slides = document.querySelectorAll('.hero-slide');
const indicators = document.querySelectorAll('.indicator');

function showSlide(index) {
    if (!slides || slides.length === 0) return;
    
    slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
    });
    
    if (indicators) {
        indicators.forEach((indicator, i) => {
            indicator.classList.toggle('active', i === index);
        });
    }
}

function nextSlide() {
    if (!slides || slides.length === 0) return;
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
}

// Auto-advance carousel
let carouselInterval;
function startCarousel() {
    carouselInterval = setInterval(nextSlide, 5000);
}

function stopCarousel() {
    if (carouselInterval) {
        clearInterval(carouselInterval);
    }
}

// Indicator click handlers
if (indicators) {
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            currentSlide = index;
            showSlide(currentSlide);
            stopCarousel();
            startCarousel();
        });
    });
}

// Pause carousel on hover
const heroSection = document.querySelector('.hero-section');
if (heroSection) {
    heroSection.addEventListener('mouseenter', stopCarousel);
    heroSection.addEventListener('mouseleave', startCarousel);
}

// Get top-rated products (for best sellers)
function getTopRatedProducts(count = 8) {
    if (typeof products === 'undefined') return [];
    return [...products]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, count);
}

// Get deals (products with good ratings and reasonable prices)
function getDeals(count = 4) {
    if (typeof products === 'undefined') return [];
    return [...products]
        .filter(p => p.rating >= 4.0 && p.price < 100)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, count);
}

// Get customer favorites (highly rated with many reviews)
function getCustomerFavorites(count = 8) {
    if (typeof products === 'undefined') return [];
    return [...products]
        .filter(p => p.reviews > 2000 && p.rating >= 4.5)
        .sort((a, b) => b.reviews - a.reviews)
        .slice(0, count);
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

// Render product card
function renderProductCard(product, container) {
    if (!container || !product) return;
    
    try {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        
        const productName = escapeHtml(product.name);
        const productImage = escapeHtml(product.image || fallbackImage);
        const productPrice = product.price.toFixed(2);
        const productId = product.id;
        const productReviews = product.reviews.toLocaleString();
        const stars = generateStarRating(product.rating);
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
        
        container.appendChild(productCard);
        
        // Add event listener for add to cart
        const addButton = productCard.querySelector('.add-to-cart');
        if (addButton) {
            addButton.addEventListener('click', function() {
                addToCart(product);
            });
        }
    } catch (error) {
        console.error('Error rendering product card:', error);
    }
}

// Add to cart function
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
        if (cartCount) {
            cartCount.classList.add('cart-animation');
            setTimeout(() => {
                cartCount.classList.remove('cart-animation');
            }, 500);
        }
        Toast.success(`${escapeHtml(product.name)} added to cart!`);
    } catch (error) {
        console.error('Error adding to cart:', error);
        Toast.error('Failed to add item to cart. Please try again.');
    }
}

// Render deals
function renderDeals() {
    const dealsGrid = document.getElementById('dealsGrid');
    if (!dealsGrid) return;
    
    dealsGrid.innerHTML = '';
    const deals = getDeals(4);
    
    deals.forEach(product => {
        renderProductCard(product, dealsGrid);
    });
}

// Render best sellers
function renderBestsellers() {
    const bestsellersGrid = document.getElementById('bestsellersGrid');
    if (!bestsellersGrid) return;
    
    bestsellersGrid.innerHTML = '';
    const bestsellers = getTopRatedProducts(8);
    
    bestsellers.forEach(product => {
        renderProductCard(product, bestsellersGrid);
    });
}

// Render customer favorites
function renderFavorites() {
    const favoritesGrid = document.getElementById('favoritesGrid');
    if (!favoritesGrid) return;
    
    favoritesGrid.innerHTML = '';
    const favorites = getCustomerFavorites(8);
    
    favorites.forEach(product => {
        renderProductCard(product, favoritesGrid);
    });
}

// Search functionality (same as shop page)
let searchQuery = '';
let filteredProducts = [];

// Debounce function for search
function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

// Perform search and show results
function performHomeSearch() {
    const searchInput = document.getElementById('homeSearchInput');
    const searchResultsSection = document.getElementById('searchResultsSection');
    const searchResultsGrid = document.getElementById('searchResultsGrid');
    const searchResultsCount = document.getElementById('searchResultsCount');
    
    if (!searchInput || !searchResultsSection || !searchResultsGrid) return;
    
    searchQuery = searchInput.value.trim().toLowerCase();
    
    if (!searchQuery) {
        closeSearchResults();
        return;
    }
    
    // Filter products
    if (typeof products === 'undefined') {
        Toast.error('Products not loaded. Please refresh the page.');
        return;
    }
    
    filteredProducts = products.filter(product => {
        return product.name.toLowerCase().includes(searchQuery) ||
               product.category.toLowerCase().includes(searchQuery) ||
               (product.description && product.description.toLowerCase().includes(searchQuery));
    });
    
    // Show search results section
    searchResultsSection.style.display = 'block';
    
    // Scroll to search results
    searchResultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // Update results count
    if (searchResultsCount) {
        searchResultsCount.textContent = `${filteredProducts.length} result${filteredProducts.length !== 1 ? 's' : ''} found for "${escapeHtml(searchInput.value.trim())}"`;
    }
    
    // Render search results
    searchResultsGrid.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        searchResultsGrid.innerHTML = '<p style="text-align: center; color: #6b7280; grid-column: 1 / -1; padding: 40px;">No products found matching your search.</p>';
        return;
    }
    
    filteredProducts.forEach(product => {
        renderProductCard(product, searchResultsGrid);
    });
}

// Close search results
function closeSearchResults() {
    const searchResultsSection = document.getElementById('searchResultsSection');
    const searchInput = document.getElementById('homeSearchInput');
    
    if (searchResultsSection) {
        searchResultsSection.style.display = 'none';
    }
    
    if (searchInput) {
        searchInput.value = '';
    }
    
    searchQuery = '';
    filteredProducts = [];
}

// Newsletter form handler
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const emailInput = this.querySelector('input[type="email"]');
        if (emailInput && emailInput.value) {
            Toast.success('Thank you for subscribing!');
            emailInput.value = '';
        }
    });
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    if (typeof products === 'undefined') {
        Toast.error('Products failed to load. Please refresh the page.');
        return;
    }

    updateCartCount();
    startCarousel();
    renderDeals();
    renderBestsellers();
    renderFavorites();

    // Handle search functionality (same as shop page)
    const searchInput = document.getElementById('homeSearchInput');
    const searchButton = document.querySelector('.search-button');
    
    if (searchInput) {
        // Search on Enter key
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performHomeSearch();
            }
        });
        
        // Real-time search with debounce (same as shop page)
        searchInput.addEventListener('input', debounce(function() {
            if (this.value.trim()) {
                performHomeSearch();
            } else {
                closeSearchResults();
            }
        }, 300));
    }
    
    if (searchButton) {
        searchButton.addEventListener('click', function(e) {
            e.preventDefault();
            performHomeSearch();
        });
    }
});

