
// ===================================
// MoneyMate - Income & Expense Tracker
// ===================================

// 1. Get HTML elements
const transactionForm = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncomeElement = document.getElementById("total-income");
const totalExpensesElement = document.getElementById("total-expenses");
const balanceElement = document.getElementById("balance");

const transactionList = document.getElementById("transaction-list");
const emptyState = document.getElementById("empty-state");
const formError = document.getElementById("form-error");
const filterType = document.getElementById("filter-type");

// 2. Load saved transactions
let transactions = [];

try {
    transactions = JSON.parse(localStorage.getItem("transactions")) || [];
} catch (error) {
    transactions = [];
}

// 3. Set today's date automatically
const today = new Date();

const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.value = localDate;

// 4. Format currency into Indian Rupees
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};

// 5. Save transactions in localStorage
const saveTransactions = () => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
};

// 6. Calculate income, expenses and balance
const updateSummary = () => {

    const totalIncome = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const totalExpenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const balance = totalIncome - totalExpenses;

    totalIncomeElement.textContent = formatCurrency(totalIncome);
    totalExpensesElement.textContent = formatCurrency(totalExpenses);
    balanceElement.textContent = formatCurrency(balance);
};

// 7. Display transactions
const displayTransactions = () => {

    transactionList.innerHTML = "";

    const selectedFilter = filterType.value;

    const filteredTransactions = transactions.filter(transaction => {
        return selectedFilter === "all" ||
            transaction.type === selectedFilter;
    });

    emptyState.style.display =
        filteredTransactions.length === 0 ? "block" : "none";

    filteredTransactions.forEach(transaction => {

        const listItem = document.createElement("li");
        listItem.className =
            `transaction-item ${transaction.type}-transaction`;

        const details = document.createElement("div");
        details.className = "transaction-details";

        const name = document.createElement("strong");
        name.textContent = transaction.description;

        const information = document.createElement("small");
        information.textContent =
            `${transaction.category} | ${transaction.date}`;

        const amount = document.createElement("span");
        amount.className = "transaction-amount";

        const sign = transaction.type === "income" ? "+" : "-";

        amount.textContent =
            `${sign}${formatCurrency(transaction.amount)}`;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        details.appendChild(name);
        details.appendChild(information);

        listItem.appendChild(details);
        listItem.appendChild(amount);
        listItem.appendChild(deleteButton);

        transactionList.appendChild(listItem);
    });
};

// 8. Add a new transaction
transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate all fields
    if (!description || !amountInput.value ||
        !type || !category || !date) {

        formError.textContent = "Please fill in all fields.";
        return;
    }

    // Validate positive amount
    if (!Number.isFinite(amount) || amount <= 0) {

        formError.textContent =
            "Please enter a positive amount.";

        return;
    }

    // Create transaction object
    const newTransaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date
    };

    // Add transaction
    transactions.push(newTransaction);

    // Save and refresh
    saveTransactions();
    updateSummary();
    displayTransactions();

    // Reset form
    transactionForm.reset();
    dateInput.value = localDate;
    formError.textContent = "";
});

// 9. Delete a transaction
const deleteTransaction = (id) => {

    transactions = transactions.filter(transaction => {
        return transaction.id !== id;
    });

    saveTransactions();
    updateSummary();
    displayTransactions();
};

// 10. Filter transactions
filterType.addEventListener("change", displayTransactions);

// 11. Clear error message while typing
transactionForm.addEventListener("input", () => {
    formError.textContent = "";
});

// 12. Display saved transactions when page opens
updateSummary();
displayTransactions();
