// Initialize Firebase (make sure firebase scripts are loaded)
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();

let medicines = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const medicineList = document.getElementById("medicine-list");
const searchInput = document.getElementById("searchInput");
const cartItems = document.getElementById("cartItems");
const checkoutBtn = document.getElementById("checkoutBtn");

function renderMedicines(filter = "") {
  medicineList.innerHTML = "";
  const filtered = medicines.filter(med =>
    med.name.toLowerCase().includes(filter.toLowerCase())
  );
  filtered.forEach(med => {
    const card = document.createElement("div");
    card.className = "medicine-card";
    card.innerHTML = `
      <h3>${med.name}</h3>
      <p>Price: ₹${med.price}</p>
      <button class="add-cart-btn" data-id="${med.id}">Add to Cart</button>
    `;
    medicineList.appendChild(card);
  });
}

function renderCart() {
  cartItems.innerHTML = "";
  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }
  cart.forEach(item => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <span>${item.name} (₹${item.price}) x ${item.qty}</span>
      <button data-id="${item.id}">Remove</button>
    `;
    cartItems.appendChild(div);
  });
}

searchInput.addEventListener("input", () => {
  renderMedicines(searchInput.value);
});

medicineList.addEventListener("click", e => {
  if (e.target.classList.contains("add-cart-btn")) {
    const id = e.target.getAttribute("data-id");
    const med = medicines.find(m => m.id === id);
    if (med) {
      const cartItem = cart.find(c => c.id === id);
      if (cartItem) {
        cartItem.qty += 1;
      } else {
        cart.push({ ...med, qty: 1 });
      }
      localStorage.setItem("cart", JSON.stringify(cart));
      renderCart();
    }
  }
});

cartItems.addEventListener("click", e => {
  if (e.target.tagName === "BUTTON") {
    const id = e.target.getAttribute("data-id");
    cart = cart.filter(c => c.id !== id);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
  }
});

checkoutBtn.addEventListener("click", async () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  const name = prompt("Enter your full name:");
  if (!name) return alert("Name is required!");
  const phone = prompt("Enter your phone number:");
  if (!phone) return alert("Phone number is required!");
  const address = prompt("Enter your delivery address:");
  if (!address) return alert("Address is required!");

  const order = {
    customerName: name,
    phone,
    address,
    items: cart,
    status: "Pending",
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  };

  try {
    await db.collection("orders").add(order);
    alert("Order placed successfully! You will get a call soon.");
    cart = [];
    localStorage.removeItem("cart");
    renderCart();
  } catch (error) {
    alert("Failed to place order. Please try again.");
    console.error(error);
  }
});

window.onload = () => {
  db.collection("medicines").get().then(snapshot => {
    medicines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderMedicines();
  });
  renderCart();
};
