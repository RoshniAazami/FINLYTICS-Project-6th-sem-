// Admin pages always use localhost, so they don't share the user's login
if (location.hostname === "127.0.0.1") {
    location.replace(location.href.replace("127.0.0.1", "localhost"));
}const ADMIN_API = "http://" + location.hostname + ":5001/api";

// Common API request function (uses the login cookie)
async function adminFetch(endpoint, options = {}) {
    const response = await fetch(`${ADMIN_API}${endpoint}`, {
        ...options,
        credentials: "include", // sends the login cookie
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
        window.location.href = "admin-login.html";
        throw new Error(data.message || "Please log in again.");
    }

    if (response.status === 403) {
        throw new Error(data.message || "Access denied.");
    }

    if (!response.ok) {
        throw new Error(data.message || "API request failed.");
    }

    return data;
}

// Format currency
function formatMoney(amount) {
    return "Rs. " + Number(amount || 0).toLocaleString("en-IN");
}

// Format date
function formatAdminDate(date) {
    if (!date) return "--";
    return new Date(date).toLocaleDateString();
}

// Prevent HTML injection
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Display errors or success messages
function showAdminMessage(message, type = "error") {
    const element = document.getElementById("message");

    if (element) {
        element.textContent = message;
        element.style.color = type === "success" ? "#286547" : "#c0392b";
    }
}