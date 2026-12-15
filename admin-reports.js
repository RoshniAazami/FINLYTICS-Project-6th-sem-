
document.addEventListener("DOMContentLoaded", loadAdminReports);

async function loadAdminReports() {

    try {

        const data = await adminFetch("/admin/reports");

        document.getElementById("totalIncome").textContent =
            formatMoney(data.totalIncome);

        document.getElementById("totalExpenses").textContent =
            formatMoney(data.totalExpenses);

        document.getElementById("netBalance").textContent =
            formatMoney(
                Number(data.totalIncome || 0) -
                Number(data.totalExpenses || 0)
            );

        document.getElementById("totalTransactions").textContent =
            data.totalTransactions || 0;

    } catch (error) {

        console.error(error);
        showAdminMessage(error.message);

    }
}


const refreshReports = document.getElementById("refreshButton");

if (refreshReports) {
    refreshReports.addEventListener("click", loadAdminReports);
}
