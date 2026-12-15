const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        message.textContent = "Please enter your email and password.";
        return;
    }

    try {
        message.textContent = "Logging in...";

        // The backend puts the login token in an httpOnly cookie; we only get the user's public info
        const data = await api("/login", { email, password });
        const user = data.user || {};

        // Only for display (name in the header, admin links); not used for security
        localStorage.setItem("userName", user.name || "");
        localStorage.setItem("userRole", user.role || "");

        message.textContent = "Login successful!";
        message.style.color = "green";

        setTimeout(function () {
            window.location.href = user.role === "ADMIN" ? "admin-dashboard.html" : "dashboard.html";
        }, 1000);
    } catch (error) {
        message.textContent = error.message || "Unable to connect to the server.";
        message.style.color = "red";
    }
});
