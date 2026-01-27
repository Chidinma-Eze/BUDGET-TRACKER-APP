document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const form = document.getElementById("form");
  const list = document.getElementById("list");
  const filterType = document.getElementById("filter-type");
  const incomeEl = document.getElementById("income");
  const expenseEl = document.getElementById("expenses");
  const balanceEl = document.getElementById("balance");
  const themeToggle = document.getElementById("theme-toggle");

  // Default date
  document.getElementById("date").valueAsDate = new Date();

  let currentType = "expense";
  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

  // ---------- TYPE TOGGLE ----------
  document.querySelectorAll(".type-toggle").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".type-toggle").forEach(b =>
        b.classList.remove("bg-green-100", "text-green-700")
      );
      btn.classList.add("bg-green-100", "text-green-700");
      currentType = btn.dataset.type;
    });
  });

  // ---------- FORM SUBMIT ----------
  form.addEventListener("submit", e => {
    e.preventDefault();

    const description = document.getElementById("description").value.trim();
    const amount = parseFloat(document.getElementById("amount").value);
    const date = document.getElementById("date").value;
    const category = document.getElementById("category").value;

    if (!description || isNaN(amount) || amount <= 0 || !date) {
      alert("Please fill all fields correctly");
      return;
    }

    transactions.push({
      id: Date.now().toString(),
      type: currentType,
      description,
      amount,
      date,
      category
    });

    saveTransactions();
    updateUI();
    form.reset();
    document.getElementById("date").valueAsDate = new Date();
    showNotification("Transaction added");
  });

  // ---------- FILTER ----------
  filterType.addEventListener("change", updateUI);

  // ---------- THEME ----------
  if (themeToggle) {
  themeToggle.addEventListener("click", toggleTheme);
}


  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark");
  }

  // ---------- FUNCTIONS ----------

  function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }

  function updateUI() {
    updateSummary();
    updateTransactionList();
  }

  function updateTransactionList() {
    const filter = filterType.value;
    list.innerHTML = "";

    let filtered = filter === "all"
      ? transactions
      : transactions.filter(t => t.type === filter);

    if (filtered.length === 0) {
      list.innerHTML =
        `<p class="text-center text-gray-500 py-6">No transactions</p>`;
      return;
    }

    filtered
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .forEach(t => {
        const div = document.createElement("div");
        div.className =
          "flex justify-between items-center p-4 border rounded-lg";

        div.innerHTML = `
          <div>
            <p class="font-medium">${t.description}</p>
            <p class="text-xs text-gray-500">${formatDate(t.date)} • ${t.category}</p>
          </div>
          <div class="text-right">
            <p class="${t.type === "income" ? "text-green-600" : "text-red-600"} font-bold">
              ${t.type === "income" ? "+" : "-"}$${t.amount.toFixed(2)}
            </p>
            <button data-id="${t.id}" class="delete-btn text-xs text-red-500">
              Delete
            </button>
          </div>
        `;

        list.appendChild(div);
      });

    document.querySelectorAll(".delete-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        transactions = transactions.filter(t => t.id !== btn.dataset.id);
        saveTransactions();
        updateUI();
      });
    });
  }

  function updateSummary() {
    const income = transactions
      .filter(t => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    incomeEl.textContent = `$${income.toFixed(2)}`;
    expenseEl.textContent = `$${expenses.toFixed(2)}`;
    balanceEl.textContent = `$${(income - expenses).toFixed(2)}`;
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function toggleTheme() {
    document.documentElement.classList.toggle("dark");
    localStorage.setItem(
      "theme",
      document.documentElement.classList.contains("dark") ? "dark" : "light"
    );
  }

  function showNotification(msg) {
    const div = document.createElement("div");
    div.className =
      "fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded shadow";
    div.textContent = msg;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 2500);
  }

  const clearAllBtn = document.getElementById("clear-all");

if (clearAllBtn) {
  clearAllBtn.addEventListener("click", () => {
    if (!confirm("Are you sure you want to delete ALL transactions?")) return;

    transactions = [];
    localStorage.removeItem("transactions");
    updateUI();
  });
}
const deleteAllBtn = document.getElementById("delete-all");

if (deleteAllBtn) {
  deleteAllBtn.addEventListener("click", () => {
    if (!confirm("Delete all transactions?")) return;

    transactions = [];
    localStorage.removeItem("transactions");
    updateUI();
  });
}


  updateUI();
}); 

