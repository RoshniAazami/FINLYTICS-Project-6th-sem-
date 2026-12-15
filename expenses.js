
// Get HTML elements
const expenseTable = document.getElementById("expenseTable");
const totalExpenses = document.getElementById("totalExpenses");

// Load expenses from the backend
async function loadExpenses() {

    try {

        const data = await api("/transactions");


        // Get transactions from the response
        const transactions = Array.isArray(data)
            ? data
            : (data.transactions || []);

        // Select expense transactions only
        const expenses = transactions.filter(function(transaction) {
            return transaction.type?.toLowerCase() === "expense";
        });

        // Calculate expenses for the current month
        const now = new Date();

        const monthlyExpenses = expenses.filter(function(expense) {

            const date = new Date(expense.date);

            return date.getMonth() === now.getMonth() &&
                   date.getFullYear() === now.getFullYear();

        });

        const total = monthlyExpenses.reduce(function(sum, expense) {
            return sum + (Number(expense.amount) || 0);
        }, 0);

        // Display this month's total
        totalExpenses.textContent =
            "Rs. " + total.toLocaleString("en-IN");

        // Clear existing table rows
        expenseTable.innerHTML = "";

        // Show message if there are no expenses
        if (expenses.length === 0) {

            expenseTable.innerHTML =
                "<tr><td colspan='5'>No expense records yet.</td></tr>";

            return;
        }

        // Sort newest expenses first
        expenses.sort(function(a, b) {
            return new Date(b.date) - new Date(a.date);
        });

        // Display expense records
        expenses.forEach(function(expense) {

            const row = document.createElement("tr");

            const date = expense.date
                ? new Date(expense.date).toLocaleDateString()
                : "--";

            const values = [
                date,
                expense.description || "--",
                expense.category || "--",
                "Rs. " + (Number(expense.amount) || 0)
                    .toLocaleString("en-IN"),
                "--"
            ];

            values.forEach(function(value) {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

            expenseTable.appendChild(row);

        });

    } catch (error) {

        console.error("Error loading expenses:", error);

        expenseTable.innerHTML =
            "<tr><td colspan='5'>Could not load expenses.</td></tr>";

    }
}

// Load expenses when the page opens
loadExpenses();