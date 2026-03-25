const API_BASE = "https://bookstore-backend-j02p.onrender.com";

let cart = JSON.parse(localStorage.getItem("cart")) || [];

const cartBtn = document.getElementById("cartBtn");
const cartSidebar = document.getElementById("cartSidebar");
const closeCart = document.getElementById("closeCart");
const cartItemsDiv = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

// Cart toggle
cartBtn.onclick = () => cartSidebar.classList.add("active");
closeCart.onclick = () => cartSidebar.classList.remove("active");

// Update UI
function updateCartUI() {
    cartItemsDiv.innerHTML = "";
    let total = 0;

    cart.forEach((item, i) => {
        total += item.price * item.qty;

        cartItemsDiv.innerHTML += `
        <div>
            <span>${item.title} (x${item.qty})</span>
            <button onclick="removeItem(${i})">✕</button>
        </div>
        `;
    });

    cartCount.textContent = cart.length;
    cartTotal.textContent = total;

    localStorage.setItem("cart", JSON.stringify(cart));
}

// Add to cart
document.querySelectorAll(".cart-button").forEach(btn => {
    btn.onclick = (e) => {
        const card = e.target.closest(".book-card");
        const title = card.querySelector("h3").innerText;
        const price = parseInt(card.querySelector(".price").innerText.replace("₹", ""));

        const existing = cart.find(i => i.title === title);

        if (existing) {
            existing.qty++;
        } else {
            cart.push({ title, price, qty: 1 });
        }

        updateCartUI();
    };
});

// Remove item
function removeItem(i) {
    cart.splice(i, 1);
    updateCartUI();
}

// Buy
document.querySelectorAll(".buy-button").forEach(btn => {
    btn.onclick = (e) => {
        const title = e.target.closest(".book-card").querySelector("h3").innerText;
        alert("Purchased: " + title);
    };
});

// Checkout
document.getElementById("checkoutBtn").onclick = () => {
    if (cart.length === 0) return alert("Cart empty!");
    alert("Order placed!");
    cart = [];
    updateCartUI();
};

// Search
document.getElementById("searchInput").oninput = (e) => {
    const val = e.target.value.toLowerCase();

    document.querySelectorAll(".book-card").forEach(card => {
        const text = card.innerText.toLowerCase();
        card.style.display = text.includes(val) ? "" : "none";
    });
};

// Filter
function filterBooks(cat) {
    document.querySelectorAll(".book-card").forEach(card => {
        card.style.display =
            cat === "all" || card.dataset.category === cat
            ? ""
            : "none";
    });

    document.querySelectorAll(".filters button").forEach(btn => {
        btn.classList.remove("active");
    });

    if (window.event && window.event.target) {
        window.event.target.classList.add("active");
    }
}

// Init
updateCartUI();

// ================= LOGIN / SIGNUP MODAL =================

// Elements
const accountBtn = document.getElementById("accountBtn");
const loginModal = document.getElementById("loginModal");
const closeLogin = document.getElementById("closeLogin");
const submitBtn = document.getElementById("submitBtn");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const toggleForm = document.getElementById("toggleForm");
const formTitle = document.getElementById("formTitle");

let isLoginMode = true;

// Keep user logged in after refresh
const savedUser = localStorage.getItem("loggedInUser");
if (savedUser) {
    accountBtn.innerHTML = `
        <span style="display:flex; align-items:center; gap:6px;">
            👤 
            <span style="font-size:13px;">${savedUser}</span>
        </span>
    `;
}

// Open login modal
accountBtn.onclick = () => {
    if (!localStorage.getItem("token")) {
        loginModal.classList.add("active");
    }
};

// Close login modal
closeLogin.onclick = () => {
    loginModal.classList.remove("active");
};

// Close on outside click
loginModal.onclick = (e) => {
    if (e.target === loginModal) {
        loginModal.classList.remove("active");
    }
};

// Toggle between Login and Signup
toggleForm.onclick = () => {
    isLoginMode = !isLoginMode;

    if (isLoginMode) {
        formTitle.textContent = "Login";
        submitBtn.textContent = "Login";
        toggleForm.textContent = "Don't have an account? Sign up";
    } else {
        formTitle.textContent = "Sign Up";
        submitBtn.textContent = "Create Account";
        toggleForm.textContent = "Already have an account? Login";
    }
};

// Login / Signup submit
submitBtn.onclick = async (e) => {
    e.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !password) {
        return;
    }

    try {
        if (isLoginMode) {
            // LOGIN
            const res = await fetch(`${API_BASE}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("loggedInUser", username);
                loginModal.classList.remove("active");

                accountBtn.innerHTML = `
                    <span style="display:flex; align-items:center; gap:6px;">
                        👤 
                        <span style="font-size:13px;">${username}</span>
                    </span>
                `;

                usernameInput.value = "";
                passwordInput.value = "";
            } else {
                alert(data.message || "Login failed");
            }

        } else {
            // SIGNUP
            const res = await fetch(`${API_BASE}/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            });

            const data = await res.text();

            if (res.ok) {
                isLoginMode = true;
                formTitle.textContent = "Login";
                submitBtn.textContent = "Login";
                toggleForm.textContent = "Don't have an account? Sign up";

                usernameInput.value = "";
                passwordInput.value = "";
            } else {
                alert(data || "Signup failed");
            }
        }
    } catch (err) {
        console.error(err);
        alert("Server error!");
    }
};