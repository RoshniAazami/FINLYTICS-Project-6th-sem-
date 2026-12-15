
document.addEventListener("DOMContentLoaded", loadAdminTransactions);

let transactions = [];

async function loadAdminTransactions() {

    try {

        const data = await adminFetch("/admin/transactions");

        transactions = Array.isArray(data)
            ? data
            : data.transactions || [];

        displayTransactions(transactions);

    } catch (error) {

        console.error(error);
        showAdminMessage(error.message);

    }
}


function displayTransactions(records) {

    const table = document.getElementById("transactionTable");

    if (!table) return;

    if (!records.length) {
        table.innerHTML = `
            <tr><td colspan="6">No transactions found.</td></tr>
        `;
        return;
    }

    table.innerHTML = records.map(item => `

        <tr>
            <td>${escapeHTML(formatAdminDate(item.date || item.createdAt))}</td>

            <td>${escapeHTML(item.userName || item.user?.name || "Unknown")}</td>

            <td>${escapeHTML(item.description || item.category || "--")}</td>

            <td>${escapeHTML(item.category || "--")}</td>

            <td>${escapeHTML(item.type || "--")}</td>

            <td>${formatMoney(item.amount)}</td>
        </tr>

    `).join("");

}


const transactionSearch = document.getElementById("searchTransaction");

if (transactionSearch) {

    transactionSearch.addEventListener("input", function() {

        const keyword = this.value.toLowerCase();

        displayTransactions(transactions.filter(item =>

            (item.description || "").toLowerCase().includes(keyword) ||
            (item.userName || item.user?.name || "").toLowerCase().includes(keyword) ||
            (item.type || "").toLowerCase().includes(keyword)

        ));

    });

}


const transactionRefresh = document.getElementById("refreshButton");

if (transactionRefresh) {
    transactionRefresh.addEventListener("click", loadAdminTransactions);
}