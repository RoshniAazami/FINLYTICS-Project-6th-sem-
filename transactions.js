// Get the transaction table
const transactionsTable = document.getElementById("transactionsTable");

// Load transactions from the backend
async function loadTransactions() {

    try {

        const data = await api("/transactions");

        // Support an array or an object containing transactions
        const transactions = Array.isArray(data)
            ? data
            : (data.transactions || []);

        // Clear existing table rows
        transactionsTable.innerHTML = "";

        // Show a message if there are no transactions
        if (transactions.length === 0) {
            transactionsTable.innerHTML =
                "<tr><td colspan='6'>No transactions yet.</td></tr>";
            return;
        }

        // Sort transactions by date, newest first
        transactions.sort(function(a, b) {
            return new Date(b.date) - new Date(a.date);
        });

        // Display transactions in the table
        transactions.forEach(function(transaction) {

            const row = document.createElement("tr");

            const date = transaction.date
                ? new Date(transaction.date).toLocaleDateString()
                : "--";

            const type = transaction.type
                ? transaction.type.charAt(0).toUpperCase() +
                  transaction.type.slice(1).toLowerCase()
                : "--";

            const amount =
                "Rs. " + (Number(transaction.amount) || 0).toLocaleString("en-IN");

            // Match the six HTML columns
            const values = [
                date,
                transaction.description || "--",
                transaction.category || "--",
                type,
                amount,
                "--"
            ];

            values.forEach(function(value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            transactionsTable.appendChild(row);

        });

    } catch (error) {

        console.error("Error loading transactions:", error);

        transactionsTable.innerHTML =
            "<tr><td colspan='6'>Could not load transactions.</td></tr>";

    }
}

// Run when the page opens
loadTransactions();