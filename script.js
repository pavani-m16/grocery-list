/* ========= Data: products with category + Unsplash dynamic images ========= */
const products = [
  // Cakes
  { id:1, name:"Chocolate Cake", category:"cakes", price:600, img:"https://source.unsplash.com/featured/400x300?chocolate+cake" },
  { id:2, name:"Black Forest Cake", category:"cakes", price:650, img:"https://source.unsplash.com/featured/400x300?black+forest+cake" },
  { id:3, name:"Red Velvet Cake", category:"cakes", price:700, img:"https://source.unsplash.com/featured/400x300?red+velvet+cake" },
  { id:4, name:"Vanilla Sponge Cake", category:"cakes", price:500, img:"https://source.unsplash.com/featured/400x300?vanilla+cake" },

  // Chips
  { id:11, name:"Potato Chips (Lays style)", category:"chips", price:45, img:"https://source.unsplash.com/featured/400x300?potato+chips" },
  { id:12, name:"Nacho Chips", category:"chips", price:70, img:"https://source.unsplash.com/featured/400x300?nachos" },
  { id:13, name:"Masala Kurkure", category:"chips", price:55, img:"https://source.unsplash.com/featured/400x300?crisps" },

  // Sweets
  { id:21, name:"Gulab Jamun (500g)", category:"sweets", price:220, img:"https://source.unsplash.com/featured/400x300?gulab+jamun" },
  { id:22, name:"Jalebi (500g)", category:"sweets", price:200, img:"https://source.unsplash.com/featured/400x300?jalebi" },
  { id:23, name:"Mysore Pak", category:"sweets", price:240, img:"https://source.unsplash.com/featured/400x300?indian+sweets" },

  // Vegetables
  { id:31, name:"Tomato (1kg)", category:"vegetables", price:40, img:"https://source.unsplash.com/featured/400x300?tomato" },
  { id:32, name:"Potato (1kg)", category:"vegetables", price:35, img:"https://source.unsplash.com/featured/400x300?potatoes" },
  { id:33, name:"Onion (1kg)", category:"vegetables", price:44, img:"https://source.unsplash.com/featured/400x300?onions" },
  { id:34, name:"Carrot (1kg)", category:"vegetables", price:60, img:"https://source.unsplash.com/featured/400x300?carrot" },

  // Biryani
  { id:41, name:"Veg Biryani (single)", category:"biryani", price:180, img:"https://source.unsplash.com/featured/400x300?veg+biryani" },
  { id:42, name:"Chicken Biryani (single)", category:"biryani", price:260, img:"https://source.unsplash.com/featured/400x300?chicken+biryani" },

  // Ice cream
  { id:51, name:"Vanilla Ice Cream (500ml)", category:"icecream", price:140, img:"https://source.unsplash.com/featured/400x300?vanilla+ice+cream" },
  { id:52, name:"Chocolate Ice Cream (500ml)", category:"icecream", price:160, img:"https://source.unsplash.com/featured/400x300?chocolate+ice+cream" },
  { id:53, name:"Strawberry Ice Cream (500ml)", category:"icecream", price:150, img:"https://source.unsplash.com/featured/400x300?strawberry+ice+cream" }
];

/* ========= DOM elements ========= */
const itemsGrid = document.getElementById('itemsGrid');
const categoryBar = document.getElementById('categoryBar');
const cartList = document.getElementById('cartList');
const totalPriceEl = document.getElementById('totalPrice');

const addressBtn = document.getElementById('addressBtn');
const addressText = document.getElementById('addressText');
const addressModal = document.getElementById('addressModal');
const addressInput = document.getElementById('addressInput');
const saveAddress = document.getElementById('saveAddress');
const closeModal = document.getElementById('closeModal');
const useGeo = document.getElementById('useGeo');

const searchInput = document.getElementById('searchInput');
const paymentSelect = document.getElementById('paymentSelect');
const placeOrderBtn = document.getElementById('placeOrder');
const orderNow = document.getElementById('orderNow');

let cart = [];
let total = 0;

/* ========= Utilities ========= */
function formatRupee(n){ return Math.round(n); }

/* ========= Address handling ========= */
function loadAddress(){
  const saved = localStorage.getItem('deliveryAddress');
  if(saved){
    addressText.textContent = saved;
  } else {
    addressText.textContent = 'Tap to add delivery address';
  }
}
function openAddressModal(){
  addressModal.classList.remove('hidden');
  addressInput.value = localStorage.getItem('deliveryAddress') || '';
}
function closeAddressModal(){
  addressModal.classList.add('hidden');
}
addressBtn.addEventListener('click', openAddressModal);
closeModal.addEventListener('click', closeAddressModal);
saveAddress.addEventListener('click', ()=>{
  const v = addressInput.value.trim();
  if(v===''){ alert('Please enter a valid address'); return; }
  localStorage.setItem('deliveryAddress', v);
  loadAddress();
  closeAddressModal();
});
useGeo.addEventListener('click', ()=>{
  if(!navigator.geolocation){ alert('Geolocation not supported by your browser'); return;}
  useGeo.textContent = 'Locating...';
  navigator.geolocation.getCurrentPosition(pos=>{
    const {latitude, longitude} = pos.coords;
    const val = `Current location (lat:${latitude.toFixed(4)}, lon:${longitude.toFixed(4)})`;
    localStorage.setItem('deliveryAddress', val);
    loadAddress();
    addressInput.value = val;
    useGeo.textContent = 'Use my location';
  }, err=>{
    alert('Unable to fetch location: ' + err.message);
    useGeo.textContent = 'Use my location';
  }, {timeout:10000});
});

/* ========= Categories UI ========= */
const categories = ['all', ...Array.from(new Set(products.map(p=>p.category)))];
function renderCategories(){
  categoryBar.innerHTML = '';
  categories.forEach(cat=>{
    const btn = document.createElement('button');
    btn.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    btn.addEventListener('click', ()=> filterByCategory(cat));
    categoryBar.appendChild(btn);
  });
}

/* ========= Product rendering ========= */
function renderProducts(list){
  itemsGrid.innerHTML = '';
  list.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'card';
    // show original price struck and discounted price
    const discounted = formatRupee(p.price * 0.5);
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}" loading="lazy">
      <div class="title">${p.name}</div>
      <div class="price-row">
        <div class="orig">₹${p.price}</div>
        <div class="discount">₹${discounted} • 50% OFF</div>
      </div>
      <button class="add-btn">Add to cart</button>
    `;
    card.querySelector('.add-btn').addEventListener('click', ()=> addToCart(p));
    itemsGrid.appendChild(card);
  });
}

/* ========= Filter / Search ========= */
function filterByCategory(cat){
  if(cat==='all'){ renderProducts(products); return; }
  renderProducts(products.filter(p=>p.category===cat));
}
searchInput.addEventListener('input', ()=>{
  const q = searchInput.value.trim().toLowerCase();
  if(!q){ renderProducts(products); return; }
  renderProducts(products.filter(p => (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))));
});

/* ========= Cart actions ========= */
function addToCart(prod){
  const discounted = formatRupee(prod.price * 0.5);
  cart.push({...prod, discounted});
  total += discounted;
  updateCartUI();
}
function removeFromCart(index){
  total -= cart[index].discounted;
  cart.splice(index,1);
  updateCartUI();
}
function updateCartUI(){
  cartList.innerHTML = '';
  cart.forEach((it, idx) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${it.name} • ₹${it.discounted}</span><button title="Remove">✖</button>`;
    li.querySelector('button').addEventListener('click', ()=> removeFromCart(idx));
    cartList.appendChild(li);
  });
  totalPriceEl.textContent = formatRupee(total);
}

/* ========= Order flow ========= */
placeOrderBtn.addEventListener('click', ()=>{
  if(cart.length===0){ alert('Cart is empty. Add items first.'); return; }
  const addr = localStorage.getItem('deliveryAddress');
  if(!addr){ alert('Please add delivery address (tap the address at top).'); openAddressModal(); return; }

  const method = paymentSelect.value;
  let paymentInfo = '';
  switch(method){
    case 'gpay': paymentInfo = 'UPI: grocery@upi'; break;
    case 'paytm': paymentInfo = 'Paytm: +91 98765 43210'; break;
    case 'credit':
    case 'debit': paymentInfo = 'Enter your card details on the payment screen'; break;
    case 'cod': paymentInfo = 'Cash on Delivery'; break;
  }

  alert(`✅ Order placed!\n\nDelivery to: ${addr}\nPayment: ${paymentInfo}\nDelivery partner: Ramesh (📞 +91 98765 43210)\nTotal: ₹${formatRupee(total)}\n\nThanks — your order is confirmed.`);
  // reset
  cart = []; total = 0; updateCartUI();
});

/* ========= initial render ========= */
loadAddress();
renderCategories();
renderProducts(products);

/* helpful UI bindings */
document.getElementById('orderNow').addEventListener('click', ()=> window.scrollTo({ top: document.body.scrollHeight, behavior:'smooth' }));




