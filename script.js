
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expense");

const transactionList = document.getElementById("transaction-list");
const filterInput = document.getElementById("filter");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Format currency
function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Update dashboard
function updateDashboard() {

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((total, t) => total + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === "expense")
        .reduce((total, t) => total + t.amount, 0);

    const balance = income - expense;

    balanceDisplay.textContent = formatMoney(balance);
    incomeDisplay.textContent = formatMoney(income);
    expenseDisplay.textContent = formatMoney(expense);
}

// Display transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    const filter = filterInput.value;

    const filteredTransactions = transactions.filter(t =>
        filter === "all" || t.type === filter
    );

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            '<li class="empty">No transactions found.</li>';
        return;
    }

    filteredTransactions.forEach(transaction => {

        const li = document.createElement("li");

        li.className = `transaction ${transaction.type}`;

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h4");
        title.textContent = transaction.description;

        const date = document.createElement("small");
        date.textContent = transaction.date;

        info.append(title, date);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("span");

        const sign = transaction.type === "income" ? "+" : "-";
        amount.textContent = sign + formatMoney(transaction.amount);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        right.append(amount, deleteButton);

        li.append(info, right);

        transactionList.appendChild(li);
    });
}

// Add transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid description and amount.");
        return;
    }

    const transaction = {
        id: crypto.randomUUID(),
        description: description,
        amount: amount,
        type: type,
        date: new Date().toLocaleDateString("en-IN")
    };

    transactions.push(transaction);

    saveData();

    form.reset();

});

// Delete transaction
function deleteTransaction(id) {

    transactions = transactions.filter(t => t.id !== id);

    saveData();
}

// Save data
function saveData() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    updateDashboard();
    displayTransactions();
}

// Filter transactions
filterInput.addEventListener("change", displayTransactions);

// Initial loading
updateDashboard();
displayTransactions();
