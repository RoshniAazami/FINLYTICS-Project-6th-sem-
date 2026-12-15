
document.addEventListener("DOMContentLoaded", loadAdminUsers);

let adminUsers = [];

async function loadAdminUsers() {

    try {

        const data = await adminFetch("/admin/users");

        adminUsers = Array.isArray(data) ? data : data.users || [];

        displayAdminUsers(adminUsers);

    } catch (error) {

        console.error(error);
        showAdminMessage(error.message);

    }
}


function displayAdminUsers(users) {

    const table = document.getElementById("userTable");

    if (!table) return;

    if (!users.length) {
        table.innerHTML = `
            <tr><td colspan="5">No users found.</td></tr>
        `;
        return;
    }

    table.innerHTML = users.map(user => `
        <tr>
            <td>${escapeHTML(user.name)}</td>
            <td>${escapeHTML(user.email)}</td>
            <td>${escapeHTML(user.role || "USER")}</td>
            <td>${escapeHTML(user.status || "Active")}</td>
            <td>
                <button class="view-btn"
                    data-id="${escapeHTML(user._id)}">
                    View
                </button>
            </td>
        </tr>
    `).join("");
}


// View button functionality
document.addEventListener("click", async function(event) {

    const button = event.target.closest(".view-btn");

    if (!button) return;

    const userId = button.dataset.id;

    try {

        const data = await adminFetch(
            `/admin/users/${encodeURIComponent(userId)}`
        );

        const user = data.user || data;

        alert(
            "USER DETAILS\n\n" +
            "Name: " + (user.name || "--") + "\n" +
            "Email: " + (user.email || "--") + "\n" +
            "Role: " + (user.role || "--") + "\n" +
            "Registered: " +
            formatAdminDate(user.createdAt)
        );

    } catch (error) {

        console.error(error);
        alert(error.message);

    }

});


// Search users
const userSearch = document.getElementById("searchUser");

if (userSearch) {

    userSearch.addEventListener("input", function() {

        const keyword = this.value.toLowerCase();

        const filtered = adminUsers.filter(user =>
            (user.name || "").toLowerCase().includes(keyword) ||
            (user.email || "").toLowerCase().includes(keyword)
        );

        displayAdminUsers(filtered);

    });

}
