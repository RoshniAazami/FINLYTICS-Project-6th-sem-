/* 1. User को नाम देखाउने */

// FIX 1: "token" होइन, "userName" पढ्ने
const userName = localStorage.getItem("userName");
const welcomeUser = document.getElementById("welcomeUser");

if (welcomeUser && userName) {
  welcomeUser.innerText = "Welcome, " + userName;
}

/* 2. Dashboard को data load गर्ने */

async function loadDashboard() {
  try {
    const data = await api("/transactions");

    // Array वा object भित्रको transactions लिने
    const transactions = Array.isArray(data) ? data : data.transactions || [];

    // अहिलेको महिना र वर्ष
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    /* 3. यो महिनाको income र expenses निकाल्ने */

    const monthlyTransactions = transactions.filter(function (transaction) {
      if (!transaction.date) {
        return false;
      }

      const transactionDate = new Date(transaction.date);

      return (
        !isNaN(transactionDate.getTime()) &&
        transactionDate.getMonth() === currentMonth &&
        transactionDate.getFullYear() === currentYear
      );
    });

    let totalIncome = 0;
    let totalExpenses = 0;

    monthlyTransactions.forEach(function (transaction) {
      const amount = Number(transaction.amount) || 0;
      const type = String(transaction.type || "").toLowerCase();

      if (type === "income") {
        totalIncome += amount;
      } else if (type === "expense" || type === "expenses") {
        totalExpenses += amount;
      }
    });

    /* 4. Net balance */

    const netBalance = totalIncome - totalExpenses;

    /* 5. Summary cards update गर्ने */

    const incomeElement = document.getElementById("totalIncome");
    const expensesElement = document.getElementById("totalExpenses");
    const balanceElement = document.getElementById("netBalance");
    const countElement = document.getElementById("transactionCount");

    if (incomeElement) {
      incomeElement.innerText = "Rs. " + totalIncome.toLocaleString("en-IN");
    }

    if (expensesElement) {
      expensesElement.innerText =
        "Rs. " + totalExpenses.toLocaleString("en-IN");
    }

    if (balanceElement) {
      balanceElement.innerText = "Rs. " + netBalance.toLocaleString("en-IN");
    }

    // सबै transactions को संख्या (यो महिनाको मात्र होइन)
    if (countElement) {
      countElement.innerText = transactions.length;
    }

    /* Loan balance: what is still owed on active loans */
    const loans = await api("/loans");
    const owed = loans
      .filter((loan) => loan.status === "ACTIVE")
      .reduce((sum, loan) => sum + loan.totalToRepay - loan.amountRepaid, 0);
    const loanElement = document.getElementById("loanBalance");

    if (loanElement) {
      loanElement.innerText = "Rs. " + owed.toLocaleString("en-IN");
    }

    /* 6. पछिल्ला ५ transactions देखाउने */

    const transactionTable = document.getElementById("transactionTable");

    if (!transactionTable) {
      console.error("transactionTable was not found in dashboard.html");
      return;
    }

    transactionTable.innerHTML = "";

    // नयाँ माथि, पुरानो तल
    const recentTransactions = [...transactions]
      .sort(function (a, b) {
        return new Date(b.date || 0) - new Date(a.date || 0);
      })
      .slice(0, 5);

    if (recentTransactions.length === 0) {
      transactionTable.innerHTML =
        "<tr><td colspan='5'>No transactions yet</td></tr>";
    } else {
      recentTransactions.forEach(function (transaction) {
        const row = document.createElement("tr");

        const date = transaction.date
          ? new Date(transaction.date).toLocaleDateString()
          : "--";

        const values = [
          date,
          transaction.description || transaction.title || "--",
          transaction.category || "--",
          transaction.type || "--",
          "Rs. " + (Number(transaction.amount) || 0).toLocaleString("en-IN"),
        ];

        values.forEach(function (value) {
          const cell = document.createElement("td");

          cell.textContent = value;

          row.appendChild(cell);
        });

        transactionTable.appendChild(row);
      });
    }

    console.log("Dashboard loaded successfully!");
    console.log("Total transactions:", transactions.length);
  } catch (error) {
    console.error("Dashboard error:", error);
  }
}

/* 7. Page खुल्दा चलाउने */

loadDashboard();
