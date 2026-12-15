// Bar graph + category charts, used by BOTH dashboards
(async function () {
    const isAdmin = typeof adminFetch === "function";
    const get = path => isAdmin ? adminFetch("/admin" + path) : api(path);

    const data = await get("/transactions");
    const transactions = Array.isArray(data) ? data : data.transactions || [];
    const loans = await get("/loans");

    const month = document.getElementById("monthSelect");
    month.selectedIndex = new Date().getMonth();

    // Keep only records from the selected month of this year
    function inMonth(list, field) {
        return list.filter(item => {
            const d = new Date(item[field]);
            return d.getMonth() === month.selectedIndex &&
                   d.getFullYear() === new Date().getFullYear();
        });
    }

    const sum = list => list.reduce((total, item) => total + Number(item.amount), 0);

    function categoryRows(list) {
        const totals = {};
        list.forEach(t => {
            const name = String(t.category || "other").toLowerCase().replace(/[<>&]/g, "");
            totals[name] = (totals[name] || 0) + Number(t.amount);
        });

        const all = sum(list);
        const rows = Object.keys(totals).map(name => {
            const percent = Math.round(totals[name] / all * 100);
            return `<div class="category-item" style="grid-template-columns: 100px 1fr 40px">
                <span>${name}</span>
                <div class="progress"><div class="progress-fill" style="width:${percent}%"></div></div>
                <span>${percent}%</span>
            </div>`;
        }).join("");

        return `<div class="category-chart">${rows || "<p>No data for this month</p>"}</div>`;
    }

    const categoryCard = document.querySelector(".category-chart").closest(".chart-card");

    function draw() {
        const income = inMonth(transactions, "date").filter(t => t.type === "income");
        const expense = inMonth(transactions, "date").filter(t => t.type === "expense");
        const values = [sum(income), sum(expense), sum(inMonth(loans, "createdAt"))];
        const biggest = Math.max(...values, 1);

        document.querySelectorAll(".chart-placeholder .bar").forEach((bar, i) => {
            bar.style.height = Math.max(30, values[i] / biggest * 180) + "px";
            bar.title = "Rs. " + values[i].toLocaleString("en-IN");
        });

        categoryCard.innerHTML = `
            <div class="card-header"><h2>Expense Categories</h2></div>
            ${categoryRows([
                ...expense,
                ...inMonth(transactions, "date")
                    .filter(t => t.type === "REPAYMENT")
                    .map(t => ({ ...t, category: "loan repayment" }))
            ])}            <div class="card-header" style="margin-top:30px"><h2>Income Categories</h2></div>
            ${categoryRows(income)}`;
    }

    month.addEventListener("change", draw);
    draw();
})().catch(error => console.error("Chart error:", error));