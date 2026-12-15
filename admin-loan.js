// FINLYTICS ADMIN LOANS

const loanTableBody = document.getElementById("loanTableBody");
const message = document.getElementById("message");
const refreshButton = document.getElementById("refreshButton");
const searchLoan = document.getElementById("searchLoan");

let allLoans = [];


// Format currency
function formatCurrency(amount) {
    return "Rs. " + Number(amount || 0).toLocaleString("en-IN");
}


// Format date
function formatDate(date) {
    if (!date) return "--";

    return new Date(date).toLocaleDateString();
}


// Get loan amount
function getLoanAmount(loan) {
    return Number(loan.amount || loan.loanAmount || 0);
}


// Get total repayment amount
function getTotalRepayment(loan) {
    return Number(
        loan.totalRepayment ||
        loan.totalToRepay ||
        loan.totalAmount ||
        getLoanAmount(loan) + Number(loan.interestAmount || 0)
    );
}


// Get remaining balance
function getRemainingAmount(loan) {
    if (loan.remainingAmount !== undefined) {
        return Number(loan.remainingAmount);
    }

    if (loan.remaining !== undefined) {
        return Number(loan.remaining);
    }

    return Math.max(
        0,
        getTotalRepayment(loan) - Number(loan.amountRepaid || 0)
    );
}


// Get user information
function getUserName(loan) {
    const user = loan.userId || loan.user || {};

    if (typeof user === "string") {
        return "User ID: " + user;
    }

    return user.name || user.fullName || "Unknown User";
}


function getUserEmail(loan) {
    const user = loan.userId || loan.user || {};

    if (typeof user === "object") {
        return user.email || "";
    }

    return "";
}


// Get loan status
function getLoanStatus(loan) {

    const remaining = getRemainingAmount(loan);

    if (remaining <= 0) {
        return "Completed";
    }

    return loan.status || "Active";
}


// =====================================
// LOAD ALL LOANS
// =====================================

async function loadLoans() {

    try {

        message.textContent = "Loading loan records...";

        const data = await adminFetch("/admin/loans");

        allLoans = Array.isArray(data)
            ? data
            : data.loans || [];

        updateSummary();

        displayLoans(allLoans);

        message.textContent = "Loan records loaded successfully.";

    } catch (error) {

        console.error("Admin Loans Error:", error);

        message.textContent = error.message;

        loanTableBody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load loan records.</td>
            </tr>
        `;

    }

}

// UPDATE SUMMARY CARDS

function updateSummary() {

    const totalLoans = allLoans.reduce(
        (total, loan) => total + getLoanAmount(loan), 0
    );

    const remainingLoans = allLoans.reduce(
        (total, loan) => total + getRemainingAmount(loan), 0
    );

    const activeLoans = allLoans.filter(
        loan => getRemainingAmount(loan) > 0
    ).length;


    document.getElementById("totalLoans").textContent =
        formatCurrency(totalLoans);

    document.getElementById("remainingLoans").textContent =
        formatCurrency(remainingLoans);

    document.getElementById("activeLoans").textContent =
        activeLoans;

}

// DISPLAY LOAN RECORDS

function displayLoans(loans) {

    if (!loans.length) {

        loanTableBody.innerHTML = `
            <tr>
                <td colspan="7">No loan records found.</td>
            </tr>
        `;

        return;
    }


    loanTableBody.innerHTML = loans.map(loan => {

        const amount = getLoanAmount(loan);

        const totalRepayment = getTotalRepayment(loan);

        const remaining = getRemainingAmount(loan);

        const interest = Number(
            loan.interestAmount ||
            (totalRepayment - amount) ||
            0
        );

        const status = getLoanStatus(loan);

        const statusClass = status.toLowerCase() === "completed"
            ? "completed"
            : "active";


        return `
            <tr>

                <td>
                    <strong>${escapeHTML(getUserName(loan))}</strong>
                    <br>
                    <small>${escapeHTML(getUserEmail(loan))}</small>
                </td>

                <td>${formatDate(loan.createdAt || loan.date)}</td>

                <td>${formatCurrency(amount)}</td>

                <td>${formatCurrency(interest)}</td>

                <td>${formatCurrency(totalRepayment)}</td>

                <td>${formatCurrency(remaining)}</td>

                <td>
                    <span class="loan-status ${statusClass}">
                        ${escapeHTML(status)}
                    </span>
                </td>

            </tr>
        `;

    }).join("");

}


// =====================================
// SAFE HTML OUTPUT
// =====================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);

}

// SEARCH LOANS

searchLoan.addEventListener("input", function () {

    const searchValue = this.value.toLowerCase();

    const filteredLoans = allLoans.filter(loan => {

        const name = getUserName(loan).toLowerCase();

        const email = getUserEmail(loan).toLowerCase();

        return name.includes(searchValue) ||
               email.includes(searchValue);

    });

    displayLoans(filteredLoans);

});


// REFRESH BUTTON

refreshButton.addEventListener("click", loadLoans);


// INITIAL LOAD
document.addEventListener("DOMContentLoaded", loadLoans);