// Lấy phần tử <main> để đổi giao diện sáng/tối cho toàn trang.
const element = document.querySelector("main");
// Chuyển đổi lớp dark-mode.
const toggleDarkMode = () => {
    element.classList.toggle("dark-mode");
}

// Chờ trang tải xong rồi truy cập các phần tử.
document.addEventListener("DOMContentLoaded", function () {
    // Lưu thông tin người dùng đang đăng nhập, ban đầu là chưa đăng nhập.
    let currentUser = null;
    // Đọc dữ liệu người dùng từ localStorage để duy trì trạng thái đăng nhập.
    try {
        const savedUser = localStorage.getItem("currentUser");
        currentUser = savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
        // Báo lỗi nếu dữ liệu trong localStorage bị hỏng.
        console.error("Không thể đọc thông tin người dùng đã lưu.", error);
    }

    // Tham chiếu các nút/thông tin đăng nhập trên thanh điều hướng.
    const navbarUser = document.getElementById("navbar-user");
    const loginFloatBtn = document.getElementById("login-float-btn");
    const loginFloatText = document.getElementById("login-float-text");

    // Nếu có người dùng đã đăng nhập, hiển thị tên và cho phép đăng xuất.
    if (currentUser) {
        // Ưu tiên tên người dùng; nếu không có tên thì lấy phần trước dấu @ của email.
        const displayName = currentUser.name || currentUser.email.split("@")[0];

        // Cập nhật lời chào trên thanh điều hướng nếu phần tử tồn tại.
        if (navbarUser) {
            navbarUser.textContent = `Xin chào ${displayName}`;
        }

        // Chuyển nút đăng nhập nổi thành nút đăng xuất.
        if (loginFloatBtn && loginFloatText) {
            loginFloatBtn.href = "#";
            loginFloatBtn.title = "Đăng xuất";
            loginFloatText.textContent = "Đăng xuất";

            // Xử lý xác nhận và đăng xuất khi người dùng nhấn nút.
            loginFloatBtn.addEventListener("click", function (event) {
                event.preventDefault();
                if (confirm("Bạn có chắc muốn đăng xuất tài khoản không?")) {
                    localStorage.removeItem("currentUser");
                    // Tải lại trang để cập nhật giao diện cho trạng thái chưa đăng nhập.
                    window.location.reload();
                }
            });
        }





        
        // Khởi tạo giỏ hàng chỉ khi người dùng đã đăng nhập.
        initializeCart();
    } else {
        // Khi chưa đăng nhập, yêu cầu người dùng chọn tên trên thanh điều hướng.
        if (navbarUser) {
            navbarUser.textContent = "Vui lòng đăng nhập";
            navbarUser.style.cursor = "pointer";
            // Chuyển sang trang đăng nhập khi nhấn vào lời nhắc.
            navbarUser.addEventListener("click", function () {
                window.location.href = getSigninPage();
            });
        }

        // Ngăn người chưa đăng nhập dùng giỏ hàng và yêu cầu đăng nhập.
        document.querySelectorAll("[data-cart-add]").forEach(function (button) {
            button.addEventListener("click", function () {
                requestCartLogin();
            });
        });
    }
});

// Tên khóa dùng để lưu toàn bộ giỏ hàng trong localStorage.
const cartStorageKey = "farTravelCart";

// Xác định đường dẫn trang đăng nhập tùy theo trang hiện tại là trang gốc hay trang con.
function getSigninPage() {
    const isSubpage = window.location.pathname.includes("/webpages/");
    return isSubpage ? "./signin.html" : "./webpages/signin.html";
}

// Hiển thị yêu cầu đăng nhập trước khi cho phép thao tác với giỏ hàng.
function requestCartLogin() {
    const message = "Vui lòng đăng nhập để sử dụng giỏ hàng.";
    if (confirm(message)) {
        window.location.href = getSigninPage();
    }
}

// Đọc giỏ hàng và loại bỏ dữ liệu không hợp lệ.
function getCart() {
    try {
        const savedCart = localStorage.getItem(cartStorageKey);
        // Trả về giỏ rỗng khi chưa từng lưu dữ liệu.
        if (!savedCart) {
            return [];
        }

        const cart = JSON.parse(savedCart);
        // Chỉ chấp nhận dữ liệu dạng mảng.
        if (!Array.isArray(cart)) {
            console.error("Dữ liệu giỏ hàng đã lưu không đúng định dạng.");
            return [];
        }

        // Kiểm tra từng sản phẩm: bắt buộc có id, tên và số lượng hợp lệ.
        return cart.filter(function (item) {
            return item && typeof item.id === "string" && typeof item.name === "string"
                && Number.isInteger(item.quantity) && item.quantity > 0;
        });
    } catch (error) {
        console.error("Không thể đọc dữ liệu giỏ hàng đã lưu.", error);
        return [];
    }
}

// Lưu giỏ hàng; trả về false để phần gọi hàm biết thao tác thất bại.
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

// Tạo giao diện giỏ hàng và gắn các sự kiện điều khiển.
function initializeCart() {
    // Tạo nút mở giỏ hàng ở góc trang.
    const cartButton = document.createElement("button");
    cartButton.type = "button";
    cartButton.id = "cart-open-button";
    cartButton.className = "cart-open-button";
    cartButton.addEventListener("click", openCart);

    // Đặt nút vào cụm liên hệ nổi nếu cụm này tồn tại.
    const floatingContact = document.querySelector(".floating-contact");
    if (floatingContact) {
        floatingContact.prepend(cartButton);
    } else {
        document.body.appendChild(cartButton);
    }

    // Tạo modal chứa toàn bộ bảng giỏ hàng.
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

    // Khu vực hiển thị danh sách từng sản phẩm.
    const cartItems = document.createElement("div");
    cartItems.id = "cart-items";
    cartItems.className = "cart-items";

    // Khu vực tổng kết và nút xóa toàn bộ giỏ hàng.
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

    // Ghép tiêu đề, danh sách và chân modal thành dialog hoàn chỉnh.
    cartDialog.append(cartHeader, cartItems, cartFooter);
    cartModal.appendChild(cartDialog);
    document.body.appendChild(cartModal);

    // Đóng modal khi người dùng nhấn ra vùng nền bên ngoài.
    cartModal.addEventListener("click", function (event) {
        if (event.target === cartModal) {
            closeCart();
        }
    });
    closeButton.addEventListener("click", closeCart);
    // Xác nhận rồi xóa toàn bộ sản phẩm khỏi giỏ hàng.
    clearButton.addEventListener("click", function () {
        if (getCart().length === 0) {
            return;
        }

        if (confirm("Bạn có muốn xóa tất cả sản phẩm trong giỏ hàng không?") && saveCart([])) {
            renderCart();
        }
    });

    // Gắn sự kiện thêm giỏ hàng cho tất cả nút sản phẩm.
    document.querySelectorAll("[data-cart-add]").forEach(function (button) {
        button.addEventListener("click", function () {
            addToCart(button);
        });
    });

    // Hỗ trợ đóng giỏ hàng bằng phím Escape.
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !cartModal.hidden) {
            closeCart();
        }
    });
    // Cập nhật lại giao diện nếu giỏ hàng thay đổi ở tab/trang khác.
    window.addEventListener("storage", function (event) {
        if (event.key === cartStorageKey) {
            renderCart();
        }
    });

    // Vẽ nội dung giỏ hàng lần đầu sau khi tạo giao diện.
    renderCart();
}

// Thêm sản phẩm được nhấn vào giỏ hàng.
function addToCart(button) {
    // Tìm thẻ sản phẩm chứa nút để lấy tên sản phẩm.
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

    // Chỉ lưu giá hợp lệ; nếu thiếu hoặc sai thì cho hiển thị "Liên hệ báo giá".
    const priceValue = Number(button.dataset.price);
    const price = Number.isFinite(priceValue) && priceValue > 0 ? priceValue : null;
    const cart = getCart();
    // Tìm xem sản phẩm đã có trong giỏ chưa để tăng số lượng thay vì thêm dòng mới.
    const existingItem = cart.find(function (item) {
        return item.id === button.dataset.cartId;
    });

    // Tăng số lượng nếu sản phẩm đã tồn tại.
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        // Thêm mới một dòng sản phẩm với số lượng ban đầu là 1.
        cart.push({
            id: button.dataset.cartId,
            name: nameElement.textContent.trim(),
            price: price,
            quantity: 1
        });
    }

    // Chỉ cập nhật giao diện khi lưu dữ liệu thành công.
    if (saveCart(cart)) {
        renderCart();
    }
}

// Mở modal giỏ hàng và đưa tiêu điểm vào nút đóng.
function openCart() {
    const cartModal = document.getElementById("cart-modal");
    cartModal.hidden = false;
    document.querySelector(".cart-close-button").focus();
}

// Đóng modal và trả tiêu điểm về nút mở giỏ hàng.
function closeCart() {
    document.getElementById("cart-modal").hidden = true;
    document.getElementById("cart-open-button").focus();
}

// Tải dữ liệu giỏ hàng rồi dựng lại toàn bộ giao diện danh sách.
function renderCart() {
    const cart = getCart();
    const cartItems = document.getElementById("cart-items");
    const cartSummary = document.getElementById("cart-summary");
    const cartButton = document.getElementById("cart-open-button");

    // Dừng lại nếu giao diện giỏ hàng chưa được khởi tạo.
    if (!cartItems || !cartSummary || !cartButton) {
        return;
    }

    // Cộng số lượng của mọi sản phẩm để hiển thị trên nút giỏ hàng.
    const itemCount = cart.reduce(function (total, item) {
        return total + item.quantity;
    }, 0);
    cartButton.textContent = `Giỏ hàng (${itemCount})`;
    // Xóa các dòng cũ trước khi dựng danh sách mới.
    cartItems.textContent = "";

    // Hiển thị trạng thái rỗng khi không có sản phẩm.
    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "cart-empty";
        emptyMessage.textContent = "Giỏ hàng đang trống.";
        cartItems.appendChild(emptyMessage);
        cartSummary.textContent = "Chưa có sản phẩm nào.";
        return;
    }

    // Dựng một dòng giao diện cho từng sản phẩm trong giỏ.
    cart.forEach(function (item) {
        const row = document.createElement("div");
        row.className = "cart-item";

        // Nhóm tên và giá của sản phẩm.
        const details = document.createElement("div");
        details.className = "cart-item-details";
        const name = document.createElement("h3");
        name.textContent = item.name;
        const price = document.createElement("p");
        // Hiển thị giá đã lưu hoặc yêu cầu liên hệ khi chưa có giá.
        price.textContent = item.price
            ? `${item.price.toLocaleString("vi-VN")} đ`
            : "Liên hệ báo giá";
        details.append(name, price);

        // Ô nhập số lượng cho phép người dùng điều chỉnh.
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
        // Cập nhật số lượng sau khi kiểm tra giá trị nhập.
        updateButton.addEventListener("click", function () {
            const newQuantity = Number(quantity.value);
            if (!Number.isInteger(newQuantity) || newQuantity < 1) {
                alert("Số lượng phải là số nguyên lớn hơn 0.");
                quantity.value = item.quantity;
                return;
            }

            // Đọc lại giỏ mới nhất để tránh ghi đè thay đổi từ nguồn khác.
            const updatedCart = getCart();
            const updatedItem = updatedCart.find(function (cartItem) {
                return cartItem.id === item.id;
            });
            // Chỉ lưu và vẽ lại khi tìm thấy sản phẩm cần cập nhật.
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
        // Xóa sản phẩm khỏi giỏ bằng cách lọc bỏ dòng trùng id.
        removeButton.addEventListener("click", function () {
            const updatedCart = getCart().filter(function (cartItem) {
                return cartItem.id !== item.id;
            });
            if (saveCart(updatedCart)) {
                renderCart();
            }
        });

        // Nhóm ô số lượng và các nút thao tác.
        const controls = document.createElement("div");
        controls.className = "cart-item-controls";
        controls.append(quantity, updateButton, removeButton);
        row.append(details, controls);
        cartItems.appendChild(row);
    });

    // Cập nhật thông tin tổng hợp ở chân giỏ hàng.
    cartSummary.textContent = `Tổng số lượng: ${itemCount} sản phẩm · Giá sẽ được xác nhận khi liên hệ.`;
}
