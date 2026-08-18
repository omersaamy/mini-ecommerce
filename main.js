// ==========================================
// 1. Target DOM Elements & Global State
// ==========================================
const API_URL = 'https://fakestoreapi.com/products';

const productGrid = document.getElementById('product-grid');
const modalPreview = document.getElementById('modal-preview');
const cartSummary = document.getElementById('cart-summary');

// Form Filter Elements
const filterForm = document.querySelector('.filters-grid');
const searchInput = filterForm.querySelector('input[type="search"]');
const categorySelect = filterForm.querySelectorAll('select')[0];
const minPriceInput = filterForm.querySelectorAll('input[type="number"]')[0];
const maxPriceInput = filterForm.querySelectorAll('input[type="number"]')[1];
const applyBtn = filterForm.querySelector('.btn-filter');
const sortSelect = filterForm.querySelectorAll('select')[1];

// Global State
let allProducts = [];
let currentFilteredProducts = []; // حفظ النتائج المفلترة للتقسيم
let cart = [];

// Pagination State
let currentPage = 1;
const itemsPerPage = 6; // عدد المنتجات في كل صفحة

// ==========================================
// 2. Fetch Data from Fake API
// ==========================================
async function fetchProducts() {
  try {
    productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Loading products...</p>';
    
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    allProducts = await response.json();
    currentFilteredProducts = [...allProducts];
    
    displayProducts(currentFilteredProducts);
  } catch (error) {
    console.error('Error fetching data:', error);
    productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: red;">Failed to load products. Please try again later.</p>';
  }
}

// ==========================================
// 3. Render Product Cards with Pagination
// ==========================================
function displayProducts(products) {
  productGrid.innerHTML = '';

  if (products.length === 0) {
    productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No products match your search criteria.</p>';
    renderPaginationControls(0);
    return;
  }

  // حساب المنتجات الخاصة بالصفحة الحالية فقط
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = products.slice(startIndex, endIndex);

  paginatedProducts.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${product.image}" alt="${product.title}">
      <h3>${product.title}</h3>
      <p class="price">$${product.price.toFixed(2)}</p>
      <div style="display: flex; gap: 10px; justify-content: center; margin-top: 15px;">
        <button class="view-details" data-id="${product.id}">View Details</button>
        <button class="btn-filter add-to-cart" data-id="${product.id}">Add to Cart</button>
      </div>
    `;
    productGrid.appendChild(card);
  });

  // تحديث أزرار التنقل بين الصفحات
  renderPaginationControls(products.length);
}

// ==========================================
// 4. Pagination UI Builder
// ==========================================
function renderPaginationControls(totalItems) {
  let paginationContainer = document.getElementById('pagination-controls');

  // إذا لم يكن حاوي الصفحات موجوداً، يتم إنشاؤه ديناميكياً تحت الشبكة
  if (!paginationContainer) {
    paginationContainer = document.createElement('div');
    paginationContainer.id = 'pagination-controls';
    paginationContainer.style.cssText = 'display: flex; justify-content: center; align-items: center; gap: 8px; margin-top: 30px; grid-column: 1/-1;';
    productGrid.after(paginationContainer);
  }

  const totalPages = Math.ceil(totalItems / itemsPerPage);
  paginationContainer.innerHTML = '';

  if (totalPages <= 1) return; // لا داعي لعرض أزرار إذا كانت صفحة واحدة أو أقل

  // زر الصفحة السابقة
  const prevBtn = document.createElement('button');
  prevBtn.textContent = '« Prev';
  prevBtn.className = 'btn-filter page-nav-btn';
  prevBtn.disabled = currentPage === 1;
  prevBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      displayProducts(currentFilteredProducts);
      window.scrollTo({ top: productGrid.offsetTop - 100, behavior: 'smooth' });
    }
  });
  paginationContainer.appendChild(prevBtn);

  // أزرار أرقام الصفحات
  for (let i = 1; i <= totalPages; i++) {
    const pageBtn = document.createElement('button');
    pageBtn.textContent = i;
    pageBtn.className = 'btn-filter page-num-btn';
    
    if (i === currentPage) {
      pageBtn.style.backgroundColor = '#2c2f33'; // تمييز الصفحة الحالية
    } else {
      pageBtn.style.backgroundColor = '#6c757d';
    }

    pageBtn.addEventListener('click', () => {
      currentPage = i;
      displayProducts(currentFilteredProducts);
      window.scrollTo({ top: productGrid.offsetTop - 100, behavior: 'smooth' });
    });
    paginationContainer.appendChild(pageBtn);
  }

  // زر الصفحة التالية
  const nextBtn = document.createElement('button');
  nextBtn.textContent = 'Next »';
  nextBtn.className = 'btn-filter page-nav-btn';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage++;
      displayProducts(currentFilteredProducts);
      window.scrollTo({ top: productGrid.offsetTop - 100, behavior: 'smooth' });
    }
  });
  paginationContainer.appendChild(nextBtn);
}

// ==========================================
// 5. Filtering & Sorting Logic
// ==========================================
function filterAndSortProducts() {
  let filtered = [...allProducts];

  // Search by title
  const searchTerm = searchInput.value.trim().toLowerCase();
  if (searchTerm) {
    filtered = filtered.filter(p => p.title.toLowerCase().includes(searchTerm));
  }

  // Category filter
  const selectedCategory = categorySelect.value;
  if (selectedCategory !== 'All Categories') {
    filtered = filtered.filter(p => p.category === selectedCategory);
  }

  // Price Range filter
  const minPrice = parseFloat(minPriceInput.value);
  const maxPrice = parseFloat(maxPriceInput.value);

  if (!isNaN(minPrice)) {
    filtered = filtered.filter(p => p.price >= minPrice);
  }
  if (!isNaN(maxPrice)) {
    filtered = filtered.filter(p => p.price <= maxPrice);
  }

  // Sorting
  const sortValue = sortSelect.value;
  if (sortValue === 'Price: Low to High') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortValue === 'Price: High to Low') {
    filtered.sort((a, b) => b.price - a.price);
  }

  // إعادة ضبط الصفحة إلى 1 عند أي فلترة أو بحث جديد
  currentPage = 1;
  currentFilteredProducts = filtered;
  displayProducts(currentFilteredProducts);
}

// Event Listeners for Filtering
applyBtn.addEventListener('click', filterAndSortProducts);
sortSelect.addEventListener('change', filterAndSortProducts);
searchInput.addEventListener('input', filterAndSortProducts);
filterForm.addEventListener('submit', (e) => e.preventDefault());

// ==========================================
// 6. Product Modal Preview
// ==========================================
function openModal(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  modalPreview.innerHTML = `
    <div class="modal-content">
      <span class="close">&times;</span>
      <img src="${product.image}" alt="${product.title}">
      <h2>${product.title}</h2>
      <p><strong>Category:</strong> ${product.category}</p>
      <p>${product.description}</p>
      <p><strong>Price:</strong> $${product.price.toFixed(2)}</p>
      <button class="btn-filter add-to-cart" data-id="${product.id}">Add to Cart</button>
    </div>
  `;

  modalPreview.classList.remove('hidden');
  modalPreview.querySelector('.close').addEventListener('click', closeModal);
}

function closeModal() {
  modalPreview.classList.add('hidden');
  modalPreview.innerHTML = '';
}

modalPreview.addEventListener('click', (e) => {
  if (e.target === modalPreview) closeModal();
});

// ==========================================
// 7. Cart Management & Summary UI
// ==========================================
function addToCart(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCartUI();
}

function updateCartUI() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let cartListHTML = '';
  if (cart.length > 0) {
    cartListHTML = '<ul>' + cart.map(item => `
      <li>
        ${item.title} (x${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}
        <button class="remove-from-cart" data-id="${item.id}">Remove</button>
      </li>
    `).join('') + '</ul>';
  }

  cartSummary.innerHTML = `
    <h2 class="section-title">Shopping Cart</h2>
    ${cartListHTML}
    <p class="cart-line">Total Quantity: <strong>${totalQuantity}</strong></p>
    <p class="cart-line">Total Price: <strong>$${totalPrice.toFixed(2)}</strong></p>
  `;
}

// ==========================================
// 8. Event Delegation for Dynamic Buttons
// ==========================================
document.addEventListener('click', (e) => {
  const target = e.target;

  if (target.classList.contains('view-details')) {
    const id = parseInt(target.getAttribute('data-id'));
    openModal(id);
  }

  if (target.classList.contains('add-to-cart')) {
    const id = parseInt(target.getAttribute('data-id'));
    addToCart(id);
  }

  if (target.classList.contains('remove-from-cart')) {
    const id = parseInt(target.getAttribute('data-id'));
    removeFromCart(id);
  }
});

// ==========================================
// 9. Initialize App
// ==========================================
fetchProducts();