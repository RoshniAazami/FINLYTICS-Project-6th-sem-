const incomeTable = document.getElementById("incomeTable");
const totalIncome = document.getElementById("totalIncome");

// Load income records from the backend
async function loadIncome() {

    try {

        const data = await api("/transactions");

        const transactions = Array.isArray(data)
            ? data
            : (data.transactions || []);

        // Income type भएका मात्र छान्ने
        const incomes = transactions.filter(function(transaction) {
            return String(transaction.type || "").toLowerCase() === "income";
        });

        // यो महिनाको total income
        const now = new Date();

        const monthlyIncome = incomes.filter(function(income) {
            const date = new Date(income.date);

            return date.getMonth() === now.getMonth() &&
                   date.getFullYear() === now.getFullYear();
        });

        const total = monthlyIncome.reduce(function(sum, income) {
            return sum + (Number(income.amount) || 0);
        }, 0);

        totalIncome.textContent =
            "Rs. " + total.toLocaleString("en-IN");

        // Table खाली गर्ने
        incomeTable.innerHTML = "";

        if (incomes.length === 0) {
            incomeTable.innerHTML =
                "<tr><td colspan='5'>No income records yet.</td></tr>";
            return;
        }

        // नयाँ record माथि
        incomes.sort(function(a, b) {
            return new Date(b.date) - new Date(a.date);
        });

        // Table मा row बनाउने
        incomes.forEach(function(income) {

            const row = document.createElement("tr");

            const date = income.date
                ? new Date(income.date).toLocaleDateString()
                : "--";

            const values = [
                date,
                income.source || income.description || "--",
                income.category || "--",
                "Rs. " + (Number(income.amount) || 0).toLocaleString("en-IN"),
                "--"
            ];

            values.forEach(function(value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            incomeTable.appendChild(row);

        });

    } catch (error) {

        console.error("Error loading income:", error);

        incomeTable.innerHTML =
            "<tr><td colspan='5'>Could not load income records.</td></tr>";

    }

}

// Page खुल्दा चलाउने
loadIncome();