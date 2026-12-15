// Used by add-transactions.html, add-income.html and add-expenses.html.
// Income and expense pages have a fixed type; the transactions page has a type <select>.
const form = document.querySelector("form");
const fixedType = { incomeForm: "income", expenseForm: "expense" }[form.id];

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const messageEl = document.getElementById("message");

  try {
    await api("/transactions", {
      description: document.getElementById("description").value,
      amount: parseFloat(document.getElementById("amount").value),
      date: document.getElementById("date").value,
      category: document.getElementById("category").value.toLowerCase(),
      type: fixedType || document.getElementById("type").value.toLowerCase(),
    });

    messageEl.textContent = "Saved successfully!";
    messageEl.style.color = "green";
    form.reset();
  } catch (err) {
    messageEl.textContent = err.message;
    messageEl.style.color = "red";
  }
});
