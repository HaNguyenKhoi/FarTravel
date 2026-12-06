const element = document.querySelector("main");
const toggleDarkMode = () => {
    element.classList.toggle("dark-mode");
}

document.addEventListener("DOMContentLoaded", function () {
    let currentUser = null;
    try {
        const savedUser = localStorage.getItem("currentUser");
        currentUser = savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
        console.error("Không thể đọc thông tin người dùng đã lưu.", error);
    }

    const navbarUser = document.getElementById("navbar-user");
    const loginFloatBtn = document.getElementById("login-float-btn");
    const loginFloatText = document.getElementById("login-float-text");

    if (currentUser) {
        const displayName = currentUser.name || currentUser.email.split("@")[0];

        if (navbarUser) {
            navbarUser.textContent = `Xin chào ${displayName}`;
        }

        if (loginFloatBtn && loginFloatText) {
            loginFloatBtn.href = "#";
            loginFloatBtn.title = "Đăng xuất";
            loginFloatText.textContent = "Đăng xuất";

            loginFloatBtn.addEventListener("click", function (event) {
                event.preventDefault();
                if (confirm("Bạn có chắc muốn đăng xuất tài khoản không?")) {
                    localStorage.removeItem("currentUser");
                    window.location.reload();
                }
            });
        }

        initializeCart();
    } else {
        if (navbarUser) {
            navbarUser.textContent = "Vui lòng đăng nhập";
            navbarUser.style.cursor = "pointer";
            navbarUser.addEventListener("click", function () {
                window.location.href = getSigninPage();
            });
        }

        document.querySelectorAll("[data-cart-add]").forEach(function (button) {
            button.addEventListener("click", function () {
                requestCartLogin();
            });
        });
    }
});

const cartStorageKey = "farTravelCart";

function getSigninPage() {
    const isSubpage = window.location.pathname.includes("/webpages/");
    return isSubpage ? "./signin.html" : "./webpages/signin.html";
}

function requestCartLogin() {
    const message = "Vui lòng đăng nhập để sử dụng giỏ hàng.";
    if (confirm(message)) {
        window.location.href = getSigninPage();
    }
}

function getCart() {
    try {
        const savedCart = localStorage.getItem(cartStorageKey);
        if (!savedCart) {
            return [];
        }

        const cart = JSON.parse(savedCart);
        if (!Array.isArray(cart)) {
            console.error("Dữ liệu giỏ hàng đã lưu không đúng định dạng.");
            return [];
        }

        return cart.filter(function (item) {
            return item && typeof item.id === "string" && typeof item.name === "string"
                && Number.isInteger(item.quantity) && item.quantity > 0;
        });
    } catch (error) {
        console.error("Không thể đọc dữ liệu giỏ hàng đã lưu.", error);
        return [];
    }
}

function saveCart(cart) {
    try {
        localStorage.setItem(cartStorageKey, JSON.stringify(cart));
        return true;
    } catch (error) {
        console.error("Không thể lưu giỏ hàng vào localStorage.", error);
        alert("Không thể lưu giỏ hàng. Vui lòng kiểm tra cài đặt trình duyệt.");
        return false;
    }
}

function initializeCart() {
    const cartButton = document.createElement("button");
    cartButton.type = "button";
    cartButton.id = "cart-open-button";
    cartButton.className = "cart-open-button";
    cartButton.addEventListener("click", openCart);

    const floatingContact = document.querySelector(".floating-contact");
    if (floatingContact) {
        floatingContact.prepend(cartButton);
    } else {
        document.body.appendChild(cartButton);
    }

    const cartModal = document.createElement("div");
    cartModal.id = "cart-modal";
    cartModal.className = "cart-modal";
    cartModal.hidden = true;
    cartModal.setAttribute("role", "dialog");
    cartModal.setAttribute("aria-modal", "true");
    cartModal.setAttribute("aria-labelledby", "cart-title");

    const cartDialog = document.createElement("div");
    cartDialog.className = "cart-dialog";

    const cartHeader = document.createElement("div");
    cartHeader.className = "cart-header";
    const cartTitle = document.createElement("h2");
    cartTitle.id = "cart-title";
    cartTitle.textContent = "Giỏ hàng";
    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "cart-close-button";
    closeButton.textContent = "×";
    closeButton.setAttribute("aria-label", "Đóng giỏ hàng");
    cartHeader.append(cartTitle, closeButton);

    const cartItems = document.createElement("div");
    cartItems.id = "cart-items";
    cartItems.className = "cart-items";

    const cartFooter = document.createElement("div");
    cartFooter.className = "cart-footer";
    const cartSummary = document.createElement("p");
    cartSummary.id = "cart-summary";
    const clearButton = document.createElement("button");
    clearButton.type = "button";
    clearButton.id = "cart-clear-button";
    clearButton.className = "cart-clear-button";
    clearButton.textContent = "Xóa tất cả";
    cartFooter.append(cartSummary, clearButton);

    cartDialog.append(cartHeader, cartItems, cartFooter);
    cartModal.appendChild(cartDialog);
    document.body.appendChild(cartModal);

    cartModal.addEventListener("click", function (event) {
        if (event.target === cartModal) {
            closeCart();
        }
    });
    closeButton.addEventListener("click", closeCart);
    clearButton.addEventListener("click", function () {
        if (getCart().length === 0) {
            return;
        }

        if (confirm("Bạn có muốn xóa tất cả sản phẩm trong giỏ hàng không?") && saveCart([])) {
            renderCart();
        }
    });

    document.querySelectorAll("[data-cart-add]").forEach(function (button) {
        button.addEventListener("click", function () {
            addToCart(button);
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !cartModal.hidden) {
            closeCart();
        }
    });
    window.addEventListener("storage", function (event) {
        if (event.key === cartStorageKey) {
            renderCart();
        }
    });

    renderCart();
}

function addToCart(button) {
    const productCard = button.closest(".tour-card, .tour-card2, .service-card-horizontal, .service-card-horizontal-2");
    if (!productCard) {
        console.error("Không tìm thấy thông tin sản phẩm để thêm vào giỏ hàng.");
        return;
    }

    const nameElement = productCard.querySelector(".tour-title, .tour-title2, .service-title-text");
    if (!nameElement) {
        console.error("Sản phẩm chưa có tên để thêm vào giỏ hàng.");
        return;
    }

    const priceValue = Number(button.dataset.price);
    const price = Number.isFinite(priceValue) && priceValue > 0 ? priceValue : null;
    const cart = getCart();
    const existingItem = cart.find(function (item) {
        return item.id === button.dataset.cartId;
    });

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: button.dataset.cartId,
            name: nameElement.textContent.trim(),
            price: price,
            quantity: 1
        });
    }

    if (saveCart(cart)) {
        renderCart();
    }
}

function openCart() {
    const cartModal = document.getElementById("cart-modal");
    cartModal.hidden = false;
    document.querySelector(".cart-close-button").focus();
}

function closeCart() {
    document.getElementById("cart-modal").hidden = true;
    document.getElementById("cart-open-button").focus();
}

function renderCart() {
    const cart = getCart();
    const cartItems = document.getElementById("cart-items");
    const cartSummary = document.getElementById("cart-summary");
    const cartButton = document.getElementById("cart-open-button");

    if (!cartItems || !cartSummary || !cartButton) {
        return;
    }

    const itemCount = cart.reduce(function (total, item) {
        return total + item.quantity;
    }, 0);
    cartButton.textContent = `Giỏ hàng (${itemCount})`;
    cartItems.textContent = "";

    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "cart-empty";
        emptyMessage.textContent = "Giỏ hàng đang trống.";
        cartItems.appendChild(emptyMessage);
        cartSummary.textContent = "Chưa có sản phẩm nào.";
        return;
    }

    cart.forEach(function (item) {
        const row = document.createElement("div");
        row.className = "cart-item";

        const details = document.createElement("div");
        details.className = "cart-item-details";
        const name = document.createElement("h3");
        name.textContent = item.name;
        const price = document.createElement("p");
        price.textContent = item.price
            ? `${item.price.toLocaleString("vi-VN")} đ`
            : "Liên hệ báo giá";
        details.append(name, price);

        const quantity = document.createElement("input");
        quantity.type = "number";
        quantity.min = "1";
        quantity.step = "1";
        quantity.value = item.quantity;
        quantity.setAttribute("aria-label", `Số lượng ${item.name}`);

        const updateButton = document.createElement("button");
        updateButton.type = "button";
        updateButton.className = "cart-update-button";
        updateButton.textContent = "Cập nhật";
        updateButton.addEventListener("click", function () {
            const newQuantity = Number(quantity.value);
            if (!Number.isInteger(newQuantity) || newQuantity < 1) {
                alert("Số lượng phải là số nguyên lớn hơn 0.");
                quantity.value = item.quantity;
                return;
            }

            const updatedCart = getCart();
            const updatedItem = updatedCart.find(function (cartItem) {
                return cartItem.id === item.id;
            });
            if (updatedItem) {
                updatedItem.quantity = newQuantity;
                if (saveCart(updatedCart)) {
                    renderCart();
                }
            }
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "cart-remove-button";
        removeButton.textContent = "Xóa";
        removeButton.addEventListener("click", function () {
            const updatedCart = getCart().filter(function (cartItem) {
                return cartItem.id !== item.id;
            });
            if (saveCart(updatedCart)) {
                renderCart();
            }
        });

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";
        controls.append(quantity, updateButton, removeButton);
        row.append(details, controls);
        cartItems.appendChild(row);
    });

    cartSummary.textContent = `Tổng số lượng: ${itemCount} sản phẩm · Giá sẽ được xác nhận khi liên hệ.`;
}
