# Stylezon - E-commerce Product Search Website

A modern, responsive e-commerce product search website inspired by Amazon, built with vanilla HTML, CSS, and JavaScript. Features a complete shopping experience with product browsing, search, filtering, cart management, and checkout functionality.

![Stylezon](https://img.shields.io/badge/Status-Live-success)
![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-blue)

## 🚀 Features

### Core Functionality
- **Home Page** - Beautiful landing page with hero carousel, category browsing, featured deals, and best sellers
- **Product Search** - Real-time search with debouncing, filtering by category, price, rating, and shipping options
- **Product Details** - Comprehensive product pages with images, ratings, descriptions, and add-to-cart functionality
- **Shopping Cart** - Persistent cart using localStorage with quantity management and item removal
- **Checkout** - Complete checkout flow with form validation and order processing

### User Experience
- **Responsive Design** - Fully responsive layout that works on desktop, tablet, and mobile devices
- **Modern UI/UX** - Clean, Amazon-inspired design with smooth animations and transitions
- **Toast Notifications** - User-friendly notifications for actions (add to cart, errors, etc.)
- **Accessibility** - ARIA labels, keyboard navigation, and focus management
- **Error Handling** - Comprehensive error handling with user-friendly messages

### Technical Features
- **XSS Protection** - Input sanitization to prevent cross-site scripting attacks
- **Data Validation** - Cart and form data validation
- **Local Storage** - Persistent cart across browser sessions
- **URL Parameters** - Support for category and search filtering via URL parameters
- **Pagination** - Efficient product pagination for large product lists

## 📁 Project Structure

```
Project_1_ProductSearch/
├── index.html              # Home page (GitHub Pages entry point)
├── shop.html               # Product search/shop page
├── product.html            # Product detail page
├── checkout.html           # Checkout page
│
├── css/
│   └── styles.css          # All styles consolidated
│
├── js/
│   ├── products.js         # Product data (60 products)
│   ├── utils.js            # Utility functions (XSS protection, toast, storage)
│   ├── index.js            # Home page functionality
│   ├── script.js           # Shop page functionality
│   ├── product-detail.js   # Product page functionality
│   └── checkout.js         # Checkout page functionality
│
└── README.md               # This file
```

## 🛠️ Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with Flexbox and Grid
- **JavaScript (ES6+)** - Vanilla JavaScript, no frameworks
- **Font Awesome** - Icons
- **Unsplash** - Product images

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (optional, for development)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd Project_1_ProductSearch
   ```

2. **Open in browser**
   - Simply open `index.html` in your web browser
   - Or use a local server:
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js (http-server)
     npx http-server
     
     # Using PHP
     php -S localhost:8000
     ```

3. **Access the website**
   - Open `http://localhost:8000` in your browser

## 📖 Usage

### Navigation
- **Home Page** (`index.html`) - Browse featured products, categories, and deals
- **Shop Page** (`shop.html`) - Search and filter products with advanced options
- **Product Page** (`product.html`) - View detailed product information
- **Checkout** (`checkout.html`) - Complete your purchase

### Features Guide

#### Searching Products
1. Use the search bar in the navigation
2. Type your search query
3. Results appear in real-time (home page) or on the shop page
4. Use filters to narrow down results

#### Adding to Cart
1. Click "Add to Cart" on any product
2. View cart by clicking the cart icon
3. Adjust quantities or remove items
4. Proceed to checkout when ready

#### Filtering Products
- **Category** - Filter by product category
- **Price Range** - Filter by price brackets
- **Rating** - Filter by customer ratings
- **Shipping** - Filter by shipping options (Prime, Free, Paid)

#### Sorting Products
- Featured (default)
- Price: Low to High
- Price: High to Low
- Name: A-Z

## 🌐 Deployment to GitHub Pages

This project is ready for GitHub Pages deployment:

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Enable GitHub Pages**
   - Go to your repository settings
   - Navigate to "Pages" section
   - Select source branch (usually `main` or `master`)
   - Select folder (`/root`)
   - Click "Save"

3. **Access your site**
   - Your site will be available at: `https://<username>.github.io/<repository-name>`
   - The `index.html` file will be served as the default page

## 📱 Responsive Design

The website is fully responsive and optimized for:
- **Desktop** - 4-column product grid, full navigation
- **Tablet** - 2-3 column grid, adjusted spacing
- **Mobile** - Single column, mobile-friendly navigation

## 🔒 Security Features

- **XSS Protection** - All user input is sanitized using `escapeHtml()` function
- **Data Validation** - Cart items and form data are validated before processing
- **Safe Storage** - localStorage operations wrapped in try-catch blocks

## 🎨 Design Features

- Modern gradient navigation bar
- Hero carousel with auto-rotation
- Product cards with hover effects
- Smooth animations and transitions
- Toast notification system
- Modal cart overlay
- Responsive grid layouts

## 📊 Product Data

The project includes 60 sample products across 4 categories:
- **Electronics** - Phones, laptops, accessories
- **Clothing** - Men's and women's apparel
- **Home & Kitchen** - Appliances, furniture, cookware
- **Sports & Outdoors** - Fitness equipment, camping gear

Each product includes:
- Name, description, and category
- Price and rating
- Review count
- Shipping information
- High-quality images from Unsplash

## 🐛 Known Issues

None currently. The project has been thoroughly tested and all identified issues have been resolved.

## 🔮 Future Enhancements

Potential improvements for future versions:
- User authentication and accounts
- Product reviews and ratings system
- Wishlist functionality
- Payment gateway integration
- Order history
- Product recommendations
- Admin dashboard
- Backend API integration

## 📝 License

This project is open source and available for educational purposes.

## 👨‍💻 Development

### Code Organization
- **Separation of Concerns** - HTML, CSS, and JavaScript are properly separated
- **Modular JavaScript** - Each page has its own script file
- **Shared Utilities** - Common functions in `utils.js`
- **Centralized Data** - Product data in `products.js`

### Best Practices
- Semantic HTML5
- CSS Grid and Flexbox for layouts
- ES6+ JavaScript features
- Error handling throughout
- Accessibility considerations
- Mobile-first responsive design

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For questions or support, please open an issue in the repository.

---

**Built with ❤️ for modern web development**

