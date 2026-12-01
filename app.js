const dishes = [
  {id:"green-goddess",name:"Green Goddess Bowl",category:"Bowls",price:13.5,rating:"4.9",badge:"BESTSELLER",badgeType:"popular",description:"Avocado, quinoa, cucumber & our herby tahini.",image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",alt:"Fresh green goddess bowl"},
  {id:"crispy-chicken",name:"Crispy Chicken Plate",category:"Mains",price:16,rating:"4.8",badge:"FAN FAVORITE",badgeType:"popular",description:"Golden crispy chicken with bright lemon slaw.",image:"https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=800&q=80",alt:"Golden crispy chicken with greens"},
  {id:"sunshine-bowl",name:"Sunshine Grain Bowl",category:"Bowls",price:14.5,rating:"4.9",badge:"PLANT BASED",badgeType:"",description:"Roasted sweet potato, greens & a citrus kick.",image:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80",alt:"Colorful grain bowl with vegetables"},
  {id:"avocado-toast",name:"Smashed Avo Toast",category:"Sides",price:8.5,rating:"4.7",badge:"A LITTLE EXTRA",badgeType:"",description:"Sourdough, whipped feta & chili honey.",image:"https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80",alt:"Smashed avocado toast on sourdough"},
  {id:"roast-salmon",name:"Honey Roast Salmon",category:"Mains",price:18,rating:"4.9",badge:"CHEF'S PICK",badgeType:"popular",description:"Flaky salmon, crispy potatoes & dill yogurt.",image:"https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80",alt:"Roast salmon with vegetables"},
  {id:"green-smoothie",name:"The Green Glow",category:"Drinks",price:7,rating:"4.8",badge:"COLD PRESSED",badgeType:"",description:"Spinach, mango, ginger & a little sunshine.",image:"https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=800&q=80",alt:"Fresh green smoothie"},
  {id:"crispy-potatoes",name:"Crispy Herb Potatoes",category:"Sides",price:6.5,rating:"4.8",badge:"GOLDEN GOODNESS",badgeType:"",description:"Fluffy inside, crispy outside, always gone first.",image:"https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80",alt:"Crispy roasted potatoes with herbs"},
  {id:"berry-lemonade",name:"Berry Lemonade",category:"Drinks",price:5.5,rating:"4.7",badge:"HOUSE FAVORITE",badgeType:"",description:"Real berries, fresh lemons, nothing extra.",image:"https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=800&q=80",alt:"Fresh berry lemonade"}
];
const cart = new Map();
const currency = new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0});
let activeCategory = "All";
let searchQuery = "";
let lastFocusedElement = null;
const grid = document.getElementById("menu-grid");
const cartDrawer = document.getElementById("cart-drawer");
const cartBackdrop = document.getElementById("cart-backdrop");
const toast = bootstrap.Toast.getOrCreateInstance(document.getElementById("added-toast"), {delay:1800});
const checkoutModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("checkout-modal"));
const confirmationModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("confirmation-modal"));
const dishModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("dish-modal"));
const rupee = amount => currency.format(amount);
const themeToggle = document.getElementById("theme-toggle");

function setTheme(theme){
  const isNight = theme === "night";
  document.documentElement.dataset.theme = isNight ? "night" : "day";
  themeToggle.setAttribute("aria-pressed", String(isNight));
  themeToggle.setAttribute("aria-label", `Switch to ${isNight ? "day" : "night"} mode`);
  themeToggle.querySelector(".theme-icon").textContent = isNight ? "☀" : "☾";
  themeToggle.querySelector(".theme-label").textContent = isNight ? "Day" : "Night";
  try { localStorage.setItem("daily-table-theme", isNight ? "night" : "day"); } catch {}
}

function renderMenu(){
  const filtered = dishes.filter(dish => (activeCategory === "All" || dish.category === activeCategory) && `${dish.name} ${dish.description} ${dish.category}`.toLowerCase().includes(searchQuery));
  document.getElementById("empty-state").classList.toggle("d-none", filtered.length > 0);
  grid.innerHTML = filtered.map(dish => `<div class="col-6 col-lg-3"><article class="dish-card" data-dish="${dish.id}" tabindex="0" role="button" aria-label="View ${dish.name} details"><div class="dish-image-wrap"><img class="dish-image" src="${dish.image}" alt="${dish.alt}" loading="lazy"><span class="dish-badge ${dish.badgeType}">${dish.badge}</span></div><div class="dish-info"><div class="dish-top"><h3 class="dish-name">${dish.name}</h3><span class="dish-rating">★ ${dish.rating}</span></div><p class="dish-description">${dish.description}</p><div class="dish-bottom"><span class="dish-price">${rupee(dish.price)}</span><span class="dish-view-hint">View dish <span aria-hidden="true">→</span></span></div></div></article></div>`).join("");
}
function renderCart(){
  const items = [...cart.values()];
  const count = items.reduce((sum,item)=>sum+item.quantity,0);
  const total = items.reduce((sum,item)=>sum+item.price*item.quantity,0);
  document.getElementById("cart-count").textContent = count;
  document.getElementById("cart-subtotal").textContent = currency.format(total);
  document.getElementById("checkout-total").textContent = currency.format(total);
  document.getElementById("cart-empty").hidden = count > 0;
  document.getElementById("cart-footer").hidden = count === 0;
  document.getElementById("cart-items").innerHTML = items.map(item=>`<div class="cart-line"><img src="${item.image}" alt=""><div><div class="cart-line-name">${item.name}</div><div class="cart-line-price">${rupee(item.price)} each</div><div class="quantity-controls"><button data-quantity="${item.id}" data-delta="-1" aria-label="Remove one ${item.name}">−</button><span>${item.quantity}</span><button data-quantity="${item.id}" data-delta="1" aria-label="Add one ${item.name}">+</button></div></div><strong>${rupee(item.price*item.quantity)}</strong></div>`).join("");
}
function addToCart(id){const dish=dishes.find(item=>item.id===id);if(!dish)return;const existing=cart.get(id);cart.set(id,{...dish,quantity:(existing?.quantity||0)+1});renderCart();toast.show()}
function showDish(id){const dish=dishes.find(item=>item.id===id);if(!dish)return;document.getElementById("dish-modal-body").innerHTML=`<div class="dish-detail"><div class="dish-detail-image"><img src="${dish.image.replace("w=800", "w=1100")}" alt="${dish.alt}"></div><div class="dish-detail-copy"><span class="eyebrow">${dish.category.toUpperCase()} · DAILY TABLE</span><h2 id="dish-modal-title">${dish.name}</h2><div class="dish-detail-rating">★ ${dish.rating} <span>·</span> Made fresh to order</div><p>${dish.description} Prepared in our Indiranagar kitchen with seasonal ingredients.</p><div class="dish-detail-meta"><span>Vegetarian options available</span><span>Serves 1</span></div><div class="dish-detail-order"><strong>${rupee(dish.price)}</strong><button type="button" class="btn btn-green" data-detail-add="${dish.id}">Add to order <span>+</span></button></div></div></div>`;dishModal.show()}
function openCart(){lastFocusedElement=document.activeElement;cartBackdrop.hidden=false;requestAnimationFrame(()=>cartBackdrop.classList.add("open"));cartDrawer.classList.add("open");cartDrawer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";document.getElementById("cart-close").focus()}
function closeCart(){cartDrawer.classList.remove("open");cartDrawer.setAttribute("aria-hidden","true");cartBackdrop.classList.remove("open");document.body.style.overflow="";window.setTimeout(()=>{cartBackdrop.hidden=true;if(lastFocusedElement?.isConnected)lastFocusedElement.focus()},250)}
document.querySelectorAll(".category-chip").forEach(button=>button.addEventListener("click",()=>{activeCategory=button.dataset.category;document.querySelectorAll(".category-chip").forEach(chip=>chip.classList.toggle("active",chip===button));renderMenu()}));
document.getElementById("menu-search").addEventListener("input",event=>{searchQuery=event.target.value.trim().toLowerCase();renderMenu()});
grid.addEventListener("click",event=>{const card=event.target.closest("[data-dish]");if(card)showDish(card.dataset.dish)});
grid.addEventListener("keydown",event=>{const card=event.target.closest("[data-dish]");if(card&&(event.key==="Enter"||event.key===" ")){event.preventDefault();showDish(card.dataset.dish)}});
document.getElementById("dish-modal-body").addEventListener("click",event=>{const button=event.target.closest("[data-detail-add]");if(!button)return;addToCart(button.dataset.detailAdd);dishModal.hide()});
document.getElementById("cart-items").addEventListener("click",event=>{const button=event.target.closest("[data-quantity]");if(!button)return;const item=cart.get(button.dataset.quantity);if(!item)return;item.quantity+=Number(button.dataset.delta);if(item.quantity<=0)cart.delete(item.id);else cart.set(item.id,item);renderCart()});
document.getElementById("cart-trigger").addEventListener("click",openCart);
document.getElementById("cart-close").addEventListener("click",closeCart);
cartBackdrop.addEventListener("click",closeCart);
document.getElementById("continue-shopping").addEventListener("click",()=>{closeCart();document.getElementById("menu").scrollIntoView({behavior:"smooth"})});
document.getElementById("checkout-button").addEventListener("click",()=>{if(!cart.size)return;closeCart();checkoutModal.show()});
document.getElementById("checkout-form").addEventListener("submit",event=>{event.preventDefault();if(!event.currentTarget.reportValidity())return;const name=document.getElementById("customer-name").value.trim();const orderNumber=Math.floor(1000+Math.random()*9000);document.getElementById("confirmation-copy").textContent=`Thanks, ${name}! Order #${orderNumber} is being prepared with love.`;cart.clear();renderCart();event.currentTarget.reset();checkoutModal.hide();setTimeout(()=>confirmationModal.show(),250)});
themeToggle.addEventListener("click",()=>setTheme(document.documentElement.dataset.theme === "night" ? "day" : "night"));
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&cartDrawer.classList.contains("open"))closeCart()});
try { setTheme(localStorage.getItem("daily-table-theme") || "day"); } catch { setTheme("day"); }
renderMenu();
renderCart();

