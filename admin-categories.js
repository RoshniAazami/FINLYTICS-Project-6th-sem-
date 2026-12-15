
document.addEventListener("DOMContentLoaded", loadAdminCategories);

let categories = [];

async function loadAdminCategories() {

    try {

        const data = await adminFetch("/admin/categories");

        categories = Array.isArray(data)
            ? data
            : data.categories || [];

        updateCategorySummary();

        displayCategories(categories);

    } catch (error) {

        console.error(error);
        showAdminMessage(error.message);

    }
}


function updateCategorySummary() {

    const income = categories.filter(
        item => (item.type || "").toLowerCase() === "income"
    ).length;

    const expense = categories.filter(
        item => (item.type || "").toLowerCase() === "expense"
    ).length;

    const totalTransactions = categories.reduce(
        (sum, item) => sum + Number(item.transactionCount || 0), 0
    );

    document.getElementById("totalCategories").textContent =
        categories.length;

    document.getElementById("incomeCategories").textContent = income;

    document.getElementById("expenseCategories").textContent = expense;

    document.getElementById("totalCategoryTransactions").textContent =
        totalTransactions;

}


function displayCategories(records) {

    const table = document.getElementById("categoryTableBody");

    if (!table) return;

    if (!records.length) {
        table.innerHTML = `
            <tr><td colspan="4">No categories found.</td></tr>
        `;
        return;
    }

    table.innerHTML = records.map(category => `

        <tr>
            <td>${escapeHTML(category.name)}</td>

            <td>${escapeHTML(category.type || "--")}</td>

            <td>${Number(category.transactionCount || 0)}</td>

            <td>
                <span>View only</span>
            </td>
        </tr>

    `).join("");

}


// Search categories
const categorySearch = document.getElementById("searchCategory");

if (categorySearch) {

    categorySearch.addEventListener("input", function() {

        const keyword = this.value.toLowerCase();

        displayCategories(categories.filter(category =>
            (category.name || "").toLowerCase().includes(keyword)
        ));

    });

}


// Refresh
const refreshCategories = document.getElementById("refreshButton");

if (refreshCategories) {
    refreshCategories.addEventListener("click", loadAdminCategories);
}
