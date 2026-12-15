document.addEventListener("DOMContentLoaded", () => {
    const totalIncomeElement = document.getElementById("totalIncome");
    const totalExpensesElement = document.getElementById("totalExpenses");
    const netBalanceElement = document.getElementById("netBalance");
    const totalTransactionsElement = document.getElementById("totalTransactions");
    const monthlyReportBody = document.getElementById("monthlyReportBody");

    // Format amounts in Nepalese Rupees
    function formatCurrency(amount) {
        return "Rs. " + Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // Safely display text in a table cell
    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        return cell;
    }

    // Display a message inside the monthly report table
    function showMessage(message) {
        monthlyReportBody.replaceChildren();

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = message;

        row.appendChild(cell);
        monthlyReportBody.appendChild(row);
    }

    // Display the summary cards
    function updateSummary(report) {
        const income = Number(report.totalIncome) || 0;
        const expenses = Number(report.totalExpenses) || 0;
        const balance = income - expenses;

        totalIncomeElement.textContent = formatCurrency(income);
        totalExpensesElement.textContent = formatCurrency(expenses);
        netBalanceElement.textContent = formatCurrency(balance);

        totalTransactionsElement.textContent =
            Number(report.totalTransactions) || 0;
    }

    // Display the monthly report table
    function displayMonthlyReports(months) {
        monthlyReportBody.replaceChildren();

        if (!Array.isArray(months) || months.length === 0) {
            showMessage("No monthly financial records found.");
            return;
        }

        months.forEach((month) => {
            const income = Number(month.income) || 0;
            const expenses = Number(month.expenses) || 0;
            const balance = income - expenses;

            const row = document.createElement("tr");

            row.appendChild(createCell(month.month || "Unknown"));
            row.appendChild(createCell(formatCurrency(income)));
            row.appendChild(createCell(formatCurrency(expenses)));
            row.appendChild(createCell(formatCurrency(balance)));

            monthlyReportBody.appendChild(row);
        });
    }

    // FIX 3 (नयाँ): transactions बाट report आफैं बनाउने function
    function buildReport(transactions) {
        const report = {
            totalIncome: 0,
            totalExpenses: 0,
            totalTransactions: transactions.length,
            monthlyReports: []
        };

        const months = {};   // महिना अनुसार समूह

        transactions.forEach((transaction) => {
            const amount = Number(transaction.amount) || 0;
            const type = String(transaction.type || "").toLowerCase();
            const isIncome = type === "income";
            const isExpense = type === "expense" || type === "expenses";

            // कुल जोड
            if (isIncome) report.totalIncome += amount;
            if (isExpense) report.totalExpenses += amount;

            // Date नभएको वा बिग्रेको भए महिनामा नहाल्ने
            const date = new Date(transaction.date);
            if (isNaN(date.getTime())) return;

            // key: 2026-11 जस्तो (क्रमबद्ध गर्न सजिलो)
            const key = date.getFullYear() + "-" +
                String(date.getMonth() + 1).padStart(2, "0");

            if (!months[key]) {
                months[key] = {
                    key: key,
                    month: date.toLocaleString("en-US", {
                        month: "long",
                        year: "numeric"
                    }),
                    income: 0,
                    expenses: 0
                };
            }

            if (isIncome) months[key].income += amount;
            if (isExpense) months[key].expenses += amount;
        });

        // नयाँ महिना माथि
        report.monthlyReports = Object.values(months).sort((a, b) =>
            b.key.localeCompare(a.key)
        );

        return report;
    }

    // Load financial reports from the backend
    async function loadReports() {
        try {
            showMessage("Loading report...");

            const data = await api("/transactions");

            const transactions = Array.isArray(data)
                ? data
                : (data.transactions || []);

            const report = buildReport(transactions);

            updateSummary(report);
            displayMonthlyReports(report.monthlyReports);

        } catch (error) {
            console.error("Reports error:", error);

            showMessage(
                "Unable to load reports. Please check the backend API."
            );
        }
    }

    loadReports();
});