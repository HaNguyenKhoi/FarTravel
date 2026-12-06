// Tạo 1 biến tên element để tham chiếu đến phần tử body
const element = document.querySelector("main");
// Sử dụng phương thức classList.toggle() để thêm hoặc xóa lớp "dark-mode" từ phần tử body
const toggleDarkMode = () => {
    element.classList.toggle("dark-mode");
}

// Cập nhật tên user trên navbar và đổi nút nổi thành Đăng xuất khi đã đăng nhập
document.addEventListener("DOMContentLoaded", function () {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const navbarUser = document.getElementById("navbar-user");
    const loginFloatBtn = document.getElementById("login-float-btn");
    const loginFloatText = document.getElementById("login-float-text");

    if (currentUser) {
        const displayName = currentUser.name || currentUser.email.split("@")[0];

        // 1. Hiện tên người dùng trên thanh navbar
        if (navbarUser) {
            navbarUser.textContent = `Xin chào ${displayName}`;
        }

        // 2. Đổi nút "Đăng nhập để nhận ưu đãi" thành nút "Đăng xuất" tại cùng vị trí
        if (loginFloatBtn && loginFloatText) {
            loginFloatBtn.href = "#";
            loginFloatBtn.title = "Đăng xuất";
            loginFloatText.innerHTML = "Đăng xuất";

            loginFloatBtn.addEventListener("click", function (e) {
                e.preventDefault();
                if (confirm("Bạn có chắc muốn đăng xuất tài khoản không?")) {
                    localStorage.removeItem("currentUser");
                    window.location.reload();
                }
            });
        }

    // 3. Nếu người dùng chưa đăng nhập, hiển thị thông báo và dẫn đến trang đăng nhập khi nhấp vào tên người dùng
    } else {
        if (navbarUser) {
            navbarUser.textContent = "Vui lòng đăng nhập";
            navbarUser.style.cursor = "pointer";
            navbarUser.addEventListener("click", function () {
                const isSubpage = window.location.pathname.includes("/webpages/");
                window.location.href = isSubpage ? "./signin.html" : "./webpages/signin.html";
            });
        }
    }
});
