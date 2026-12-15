document.addEventListener("DOMContentLoaded", loadAdminDashboard);

async function loadAdminDashboard() {
    // Load the bar graph and category code
    const chartScript = document.createElement("script");
    chartScript.src = "charts.js?v=2"; // ?v=2 skips the old cached copy
    document.body.appendChild(chartScript);

    try {
        const data = await adminFetch("/admin/dashboard");

        document.getElementById("totalUsers").textContent = data.totalUsers || 0;
        document.getElementById("totalTransactions").textContent = data.totalTransactions || 0;
        document.getElementById("totalIncome").textContent = formatMoney(data.totalIncome);
        document.getElementById("totalExpenses").textContent = formatMoney(data.totalExpenses);

        loadRecentTransactions(data.recentTransactions || []);
    } catch (error) {
        console.error(error);
        document.querySelector(".topbar p").textContent = "Error: " + error.message;
    }
}

function loadRecentTransactions(transactions) {
    const table = document.getElementById("transactionTable");
    if (!table) return;

    if (!transactions.length) {
        table.innerHTML = `<tr><td colspan="5">No transactions found.</td></tr>`;
        return;
    }

    table.innerHTML = transactions.map(item => `
        <tr>
            <td>${escapeHTML(formatAdminDate(item.date || item.createdAt))}</td>
            <td>${escapeHTML(item.userName || "Unknown")}</td>
            <td>${escapeHTML(item.description || item.category || "--")}</td>
            <td>${escapeHTML(item.type || "--")}</td>
            <td>${formatMoney(item.amount)}</td>
        </tr>
    `).join("");
}