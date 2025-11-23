// Script for checkout page
// Products are loaded from products.js (if needed)

// Retrieve cart from localStorage with validation
let cart = validateCart(Storage.get('cart', []));
const cartCount = document.querySelector('.cart-count');
const cartItems = document.getElementById('cartItems');
const summaryItems = document.getElementById('summaryItems');
const totalSummary = document.getElementById('totalSummary');
const checkoutForm = document.getElementById('checkoutForm');
const emptyCartMessage = document.getElementById('emptyCartMessage');
const fallbackImage = 'https://via.placeholder.com/150';

// Update cart count and UI with error handling
function updateCartUI() {
    try {
        cart = validateCart(cart);
        const totalItems = cart.reduce((total, item) => total + (item.quantity || 0), 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
        }

        if (cart.length === 0) {
            if (emptyCartMessage) emptyCartMessage.style.display = 'block';
            if (summaryItems) summaryItems.innerHTML = '';
            if (totalSummary) totalSummary.textContent = 'Total: $0.00';
            return;
        } else {
            if (emptyCartMessage) emptyCartMessage.style.display = 'none';
        }

        if (!cartItems || !summaryItems) return;

        cartItems.innerHTML = '';
        summaryItems.innerHTML = '';

        cart.forEach(item => {
            try {
                // Cart items display
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                const itemName = escapeHtml(item.name);
                const itemImage = escapeHtml(item.image || fallbackImage);
                const itemPrice = item.price.toFixed(2);
                const itemQuantity = item.quantity;
                
                cartItem.innerHTML = `
                    <img src="${itemImage}" alt="${itemName}" class="cart-item-image" onerror="this.src='${fallbackImage}'">
                    <div class="cart-item-details">
                        <div class="cart-item-name">${itemName}</div>
                        <div class="cart-item-price">$${itemPrice} x ${itemQuantity}</div>
                    </div>
                `;
                cartItems.appendChild(cartItem);

                // Order summary items
                const summaryItem = document.createElement('div');
                summaryItem.className = 'summary-item';
                const totalPrice = (item.price * item.quantity).toFixed(2);
                summaryItem.innerHTML = `
                    <span>${itemName} (x${itemQuantity})</span>
                    <span>$${totalPrice}</span>
                `;
                summaryItems.appendChild(summaryItem);
            } catch (error) {
                console.error('Error rendering cart item:', error);
            }
        });

        const total = cart.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0);
        if (totalSummary) {
            totalSummary.textContent = `Total: $${total.toFixed(2)}`;
        }
    } catch (error) {
        console.error('Error updating cart UI:', error);
        Toast.error('Failed to update cart. Please refresh the page.');
    }
}

// Form validation and order placement with error handling
if (checkoutForm) {
    checkoutForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Reset error messages
        document.querySelectorAll('.error').forEach(error => {
            if (error) error.style.display = 'none';
        });

        // Validate form fields
        const fullName = document.getElementById('fullName')?.value.trim() || '';
        const address = document.getElementById('address')?.value.trim() || '';
        const city = document.getElementById('city')?.value.trim() || '';
        const postalCode = document.getElementById('postalCode')?.value.trim() || '';
        const country = document.getElementById('country')?.value || '';
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');

        let isValid = true;

        if (!fullName) {
            const errorEl = document.getElementById('fullNameError');
            if (errorEl) errorEl.style.display = 'block';
            isValid = false;
        }
        if (!address) {
            const errorEl = document.getElementById('addressError');
            if (errorEl) errorEl.style.display = 'block';
            isValid = false;
        }
        if (!city) {
            const errorEl = document.getElementById('cityError');
            if (errorEl) errorEl.style.display = 'block';
            isValid = false;
        }
        if (!postalCode || !/^[0-9]{5,}$/.test(postalCode)) {
            const errorEl = document.getElementById('postalCodeError');
            if (errorEl) errorEl.style.display = 'block';
            isValid = false;
        }
        if (!country) {
            const errorEl = document.getElementById('countryError');
            if (errorEl) errorEl.style.display = 'block';
            isValid = false;
        }
        if (!paymentMethod) {
            const errorEl = document.getElementById('paymentError');
            if (errorEl) errorEl.style.display = 'block';
            isValid = false;
        }

        if (isValid) {
            try {
                const orderDetails = {
                    cart: cart,
                    shipping: {
                        fullName: escapeHtml(fullName),
                        address: escapeHtml(address),
                        city: escapeHtml(city),
                        postalCode: escapeHtml(postalCode),
                        country: escapeHtml(country),
                        paymentMethod: paymentMethod.value
                    },
                    total: cart.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0),
                    date: new Date().toISOString()
                };

                // Simulate order placement
                Toast.success(`Order placed successfully! Total: $${orderDetails.total.toFixed(2)}`);
                
                // Clear cart after successful order
                Storage.remove('cart');
                cart = [];
                updateCartUI();
                
                // Redirect to home page after a short delay
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } catch (error) {
                console.error('Error placing order:', error);
                Toast.error('Failed to place order. Please try again.');
            }
        } else {
            Toast.error('Please fill in all required fields correctly.');
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartUI();

    // Cart icon functionality (redirect to index)
    const cartIcon = document.getElementById('cartIcon');
    if (cartIcon) {
        cartIcon.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'index.html';
        });
    }
});

