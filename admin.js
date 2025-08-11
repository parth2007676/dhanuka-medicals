if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();
const db = firebase.firestore();

const loginForm = document.getElementById("loginForm");
const errorMsg = document.getElementById("errorMsg");
const logoutBtn = document.getElementById("logoutBtn");

const addMedicineForm = document.getElementById("addMedicineForm");
const medNameInput = document.getElementById("medName");
const medPriceInput = document.getElementById("medPrice");
const ordersList = document.getElementById("ordersList");

auth.onAuthStateChanged(user => {
  if (user) {
    // Show dashboard
    document.querySelector(".login-container")?.remove();
    logoutBtn.style.display = "inline-block";
    loadMedicines();
    loadOrders();
  } else {
    // Show login form
    logoutBtn.style.display = "none";
  }
});

loginForm?.addEventListener("submit", async e => {
  e.preventDefault();
  const email = loginForm.email.value;
  const password = loginForm.password.value;
  try {
    await auth.signInWithEmailAndPassword(email, password);
    errorMsg.textContent = "";
    window.location.href = "dashboard.html";
  } catch (err) {
    errorMsg.textContent = "Invalid email or password.";
  }
});

logoutBtn?.addEventListener("click", () => {
  auth.signOut();
  window.location.href = "login.html";
});

addMedicineForm?.addEventListener("submit", async e => {
  e.preventDefault();
  const name = medNameInput.value.trim();
  const price = parseFloat(medPriceInput.value);
  if (!name || isNaN(price) || price <= 0) {
    alert("Please enter valid medicine name and price.");
    return;
  }
  try {
    await db.collection("medicines").add({ name, price });
    alert("Medicine added successfully!");
    medNameInput.value = "";
    medPriceInput.value = "";
  } catch (err) {
    alert("Failed to add medicine. Try again.");
  }
});

function loadMedicines() {
  // Not needed on dashboard but could be used for updates
}

function loadOrders() {
  ordersList.innerHTML = "<p>Loading orders...</p>";
  db.collection("orders")
    .orderBy("createdAt", "desc")
    .onSnapshot(snapshot => {
      if (snapshot.empty) {
        ordersList.innerHTML = "<p>No orders found.</p>";
        return;
      }
      ordersList.innerHTML = "";
      snapshot.forEach(doc => {
        const order = doc.data();
        const orderDiv = document.createElement("div");
        orderDiv.className = "order-item";
        orderDiv.innerHTML = `
          <strong>Order ID:</strong> ${doc.id} <br/>
          <strong>Name:</strong> ${order.customerName} <br/>
          <strong>Phone:</strong> ${order.phone} <br/>
          <strong>Address:</strong> ${order.address} <br/>
          <strong>Status:</strong> ${order.status} <br/>
          <button data-id="${doc.id}" class="update-status-btn">Mark as Delivered</button>
          <hr/>
        `;
        ordersList.appendChild(orderDiv);
      });

      document.querySelectorAll(".update-status-btn").forEach(button => {
        button.addEventListener("click", async () => {
          const id
