import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function ViewTransactions() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [users, setUsers] = useState([]);
  const [banks, setBanks] = useState([]);
  const [branches, setBranches] = useState([]);

  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [type, setType] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const userId = localStorage.getItem("userId");
        if (!userId) return;

        const [usersRes, accountsRes, branchesRes, banksRes, transactionsRes] =
          await Promise.all([
            fetch("http://localhost:4000/users"),
            fetch("http://localhost:4000/accounts"),
            fetch("http://localhost:4000/branches"),
            fetch("http://localhost:4000/banks"),
            fetch("http://localhost:4000/transactions"),
          ]);

        const usersJson = await usersRes.json();
        const accJson = await accountsRes.json();
        const branchJson = await branchesRes.json();
        const bankJson = await banksRes.json();
        const transJson = await transactionsRes.json();

        const userAccs = accJson.filter((acc) => acc.UserId === userId);

        const enrichedAccounts = userAccs.map((acc) => {
          const branch = branchJson.find((b) => b.BranchId === acc.BranchId);
          const bank = branch
            ? bankJson.find((bk) => bk.BankId === branch.BankId)
            : null;
          return {
            ...acc,
            BranchName: branch ? branch.BranchName : "N/A",
            BankName: bank ? bank.BankName : "N/A",
          };
        });

        setAccounts(enrichedAccounts);
        setUsers(usersJson);
        setBranches(branchJson);
        setBanks(bankJson);
        setTransactions(transJson);
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    }

    fetchData();
  }, []);

  const getUserNameByAccountId = (accountId) => {
    const acc = accounts.find((a) => a.AccountId === accountId) || transactions.find(t => t.AccountId === accountId);
    if (!acc) return "N/A";
    const user = users.find((u) => u.UserId === acc.UserId);
    return user ? user.UserName : "N/A";
  };

  const handleAccountClick = (account) => {
    setSelectedAccount(account);
    applyFilters(account);
  };

  const applyFilters = (accountParam = selectedAccount) => {
    if (!accountParam) return;

    let filtered = transactions.filter((t) => t.AccountId === accountParam.AccountId);

    if (minAmount) filtered = filtered.filter((t) => parseFloat(t.Amount) >= parseFloat(minAmount));
    if (maxAmount) filtered = filtered.filter((t) => parseFloat(t.Amount) <= parseFloat(maxAmount));
    if (startDate) filtered = filtered.filter((t) => new Date(t.TransactionDate) >= new Date(startDate));
    if (endDate) filtered = filtered.filter((t) => new Date(t.TransactionDate) <= new Date(endDate));
    if (type) filtered = filtered.filter((t) => t.TransactionType === type);

    filtered = filtered.map((t) => {
      let receiverName = "N/A";
      if (t.TransactionType === "Transfer" && t.ReceiverAccountId) {
        receiverName = getUserNameByAccountId(t.ReceiverAccountId);
      } else if (t.ReceiverUserId) {
        receiverName = users.find((u) => u.UserId === t.ReceiverUserId)?.UserName || "N/A";
      }

      return {
        ...t,
        SenderName: getUserNameByAccountId(t.AccountId),
        ReceiverName: receiverName,
        Amount: parseFloat(t.Amount),
        TransactionDateObj: new Date(t.TransactionDate),
      };
    });

    // Sort latest first
    filtered.sort((a, b) => b.TransactionDateObj - a.TransactionDateObj);

    setFilteredTransactions(filtered);
  };

  const resetFilters = () => {
    setMinAmount("");
    setMaxAmount("");
    setStartDate("");
    setEndDate("");
    setType("");
    if (selectedAccount) handleAccountClick(selectedAccount);
  };

  const currentBalance = selectedAccount
    ? selectedAccount.Balance -
      filteredTransactions.reduce((sum, t) => {
        if (t.TransactionType === "Withdrawal" || t.TransactionType === "Transfer") return sum + t.Amount;
        if (t.TransactionType === "Deposit") return sum - t.Amount;
        return sum;
      }, 0)
    : 0;

  // Monthly Spending chart
  const monthlySpend = {};
  filteredTransactions.forEach((t) => {
    const month = t.TransactionDateObj.toLocaleString("en-US", { month: "short", year: "numeric" });
    if (!monthlySpend[month]) monthlySpend[month] = 0;
    monthlySpend[month] += t.Amount;
  });

  const chartData = {
    labels: Object.keys(monthlySpend),
    datasets: [{ label: "Monthly Spending", data: Object.values(monthlySpend), backgroundColor: "#007bff" }],
  };

  return (
    <div className="container my-4">
      {!selectedAccount ? (
        <>
          <h2 className="fw-bold text-center mb-4">My Accounts</h2>
          <div className="row">
            {accounts.map((acc) => (
              <div key={acc.AccountId} className="col-md-4 col-sm-6 mb-3">
                <div
                  className="card p-3 shadow-sm cursor-pointer h-100"
                  onClick={() => handleAccountClick(acc)}
                >
                  <h5>{acc.BankName}</h5>
                  <p>Branch: {acc.BranchName}</p>
                  <p>Account ID: {acc.AccountId}</p>
                  <p>Balance: ${parseFloat(acc.Balance).toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <button className="btn btn-secondary mb-3" onClick={() => setSelectedAccount(null)}>
            ← Back to Accounts
          </button>

          <h3>{selectedAccount.BankName} - {selectedAccount.BranchName}</h3>
          <p>Current Balance: ${currentBalance.toFixed(2)}</p>

          {/* Filters */}
          <div className="card p-3 mb-4 shadow-sm">
            <h5>Filter Transactions</h5>
            <div className="row g-2">
              <div className="col-md-2">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Min Amount"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Max Amount"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <input
                  type="date"
                  className="form-control"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <input
                  type="date"
                  className="form-control"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <select
                  className="form-control"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="Deposit">Deposit</option>
                  <option value="Withdrawal">Withdrawal</option>
                  <option value="Transfer">Transfer</option>
                </select>
              </div>
              <div className="col-md-2 d-flex gap-2">
                <button className="btn btn-primary" onClick={() => applyFilters()}>Apply</button>
                <button className="btn btn-secondary" onClick={resetFilters}>Reset</button>
              </div>
            </div>
          </div>

          {/* Graph */}
          <div className="mb-4">
            <h4 className="text-center mb-3">Monthly Spending</h4>
            <Bar data={chartData} />
          </div>

          {/* Transactions Grid */}
          <div className="d-grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
            {filteredTransactions.map((t) => (
              <div key={t.TransactionId} className="card p-3 shadow-sm">
                <p><strong>Type:</strong> {t.TransactionType}</p>
                <p><strong>Amount:</strong> ${t.Amount.toFixed(2)}</p>
                <p><strong>Sender:</strong> {t.SenderName}</p>
                <p><strong>Receiver:</strong> {t.ReceiverName}</p>
                <p><strong>Date:</strong> {t.TransactionDateObj.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
