
document.addEventListener("DOMContentLoaded", loadAdminIncome);

async function loadAdminIncome() {

    try {

        const data = await adminFetch("/admin/income");

        const records = Array.isArray(data)
            ? data
            : data.income || [];

        const total = records.reduce(
            (sum, item) => sum + Number(item.amount || 0), 0
        );

        const totalElement = document.getElementById("totalIncome");

        if (totalElement) {
            totalElement.textContent = formatMoney(total);
        }

        const table = document.getElementById("incomeTable");

        if (!table) return;

        if (!records.length) {
            table.innerHTML = `
                <tr><td colspan="5">No income records found.</td></tr>
            `;
            return;
        }

        table.innerHTML = records.map(item => `
            <tr>
                <td>${escapeHTML(item.userName || item.user?.name || "Unknown")}</td>
                <td>${escapeHTML(formatAdminDate(item.date || item.createdAt))}</td>
                <td>${escapeHTML(item.category || "--")}</td>
                <td>${escapeHTML(item.description || "--")}</td>
                <td>${formatMoney(item.amount)}</td>
            </tr>
        `).join("");

    } catch (error) {

        console.error(error);
        showAdminMessage(error.message);

    }
}


const refreshIncome = document.getElementById("refreshButton");

if (refreshIncome) {
    refreshIncome.addEventListener("click", loadAdminIncome);
}
