const adminLoginForm = document.getElementById("adminLoginForm");
const message = document.getElementById("message");

// Admins log in through the normal /api/login; the role in the reply says if they are an admin.
adminLoginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "";
    message.style.color = "";

    try {
        const data = await api("/login", { email, password });

        if (data.user.role !== "ADMIN") {
            await api("/logout", {});
            throw new Error("This account is not an admin.");
        }

        localStorage.setItem("userName", data.user.name || "");
        localStorage.setItem("userRole", data.user.role);

        message.textContent = "Admin login successful!";
        message.style.color = "green";

        window.location.href = "admin-dashboard.html";
    } catch (error) {
        message.textContent = error.message || "Unable to connect to the server.";
        message.style.color = "red";
    }
});
