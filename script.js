
const form = document.getElementById("expense-form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");

const list = document.getElementById("list");
const total = document.getElementById("total");
const balance = document.getElementById("balance");

const budgetInput = document.getElementById("budget");
const setBudgetBtn = document.getElementById("set-budget");
const remaining = document.getElementById("remaining");

const searchInput = document.getElementById("search");
const filterInput = document.getElementById("filter");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let monthlyBudget = Number(localStorage.getItem("budget")) || 0;

budgetInput.value = monthlyBudget;

let chart;

// Display Expenses
function displayExpenses() {
    list.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const selectedCategory = filterInput.value;

    const filteredExpenses = expenses.filter(expense => {
        const matchesName = expense.title.toLowerCase()
            .includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            expense.category === selectedCategory;

        return matchesName && matchesCategory;
    });

    filteredExpenses.forEach(expense => {
        const li = document.createElement("li");

        const details = document.createElement("span");
        details.textContent =
            `${expense.title} (${expense.category}) - ₹${expense.amount}`;

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {
            const index = expenses.indexOf(expense);
            expenses.splice(index, 1);
            saveExpenses();
        });

        li.appendChild(details);
        li.appendChild(deleteBtn);

        list.appendChild(li);
    });

    const sum = expenses.reduce(
        (total, expense) => total + expense.amount, 0
    );

    total.textContent = `₹${sum.toFixed(2)}`;
    balance.textContent = `₹${sum.toFixed(2)}`;

    updateBudget();
    updateChart();
}

// Save Expenses
function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
    displayExpenses();
}

// Add Expense
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;

    if (!title || !category || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid details!");
        return;
    }

    expenses.push({
        title,
        amount,
        category
    });

    saveExpenses();
    form.reset();
});

// Search and Filter
searchInput.addEventListener("input", displayExpenses);
filterInput.addEventListener("change", displayExpenses);

// Monthly Budget
function updateBudget() {
    const spent = expenses.reduce(
        (sum, expense) => sum + expense.amount, 0
    );

    const left = monthlyBudget - spent;

    remaining.textContent =
        `Remaining Balance: ₹${left.toFixed(2)}`;

    remaining.style.color = left < 0 ? "red" : "green";
}

setBudgetBtn.addEventListener("click", function() {
    const value = Number(budgetInput.value);

    if (!Number.isFinite(value) || value <= 0) {
        alert("Enter a valid budget!");
        return;
    }

    monthlyBudget = value;
    localStorage.setItem("budget", monthlyBudget);

    updateBudget();
});

// Expense Chart
function updateChart() {
    const categories = [
        "Food",
        "Travel",
        "Education",
        "Shopping",
        "Other"
    ];

    const amounts = categories.map(category => {
        return expenses
            .filter(expense => expense.category === category)
            .reduce((sum, expense) => sum + expense.amount, 0);
    });

    const ctx = document.getElementById("expenseChart");

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: categories,
            datasets: [{
                data: amounts,
                backgroundColor: [
                    "#3b82f6",
                    "#22c55e",
                    "#f59e0b",
                    "#ef4444",
                    "#8b5cf6"
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

// Initial Display
displayExpenses();

