// Shared by every page: calls the backend with the login cookie.
// The cookie is httpOnly, so this code never sees the token;
// credentials: "include" makes the browser send it on every request.
// Using the page's own hostname keeps the cookie same-site
// (a page on 127.0.0.1 calling localhost would be cross-site and the cookie would be dropped).
const API_URL = "http://" + location.hostname + ":5001/api";

// api("/transactions") -> GET    api("/loans", { amount, pin }) -> POST with a JSON body
async function api(path, body) {
    const response = await fetch(API_URL + path, {
        method: body ? "POST" : "GET",
        credentials: "include",
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json().catch(() => ({}));

    // Not logged in, or the 1-hour login expired: go to the login page
    if (response.status === 401 && path !== "/login") {
        location.href = "login.html";
    }

    if (!response.ok) {
        // error.status lets a page react to e.g. 404 ("no vault yet")
        throw Object.assign(
            new Error(data.message || "Request failed (HTTP " + response.status + ")."),
            { status: response.status }
        );
    }

    return data;
}
