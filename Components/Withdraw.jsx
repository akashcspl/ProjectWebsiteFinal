import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import Modal from 'bootstrap/js/dist/modal';

export default function Withdrawal() {
  const [accounts, setAccounts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [banks, setBanks] = useState([]);

  const [selectedAccount, setSelectedAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setMessage("❌ Please login first.");
        return;
      }

      try {
        const accountsRes = await fetch("http://localhost:4000/accounts");
        const accountsData = await accountsRes.json();
        setAccounts(accountsData.filter(a => a.UserId === userId));

        const branchesRes = await fetch("http://localhost:4000/branches");
        setBranches(await branchesRes.json());

        const banksRes = await fetch("http://localhost:4000/banks");
        setBanks(await banksRes.json());
      } catch (err) {
        console.error(err);
        setMessage("❌ Error loading data.");
      }
    };

    fetchData();
  }, []);

  const accObj = accounts.find(a => a.AccountId === selectedAccount);
  const branchObj = branches.find(b => b.BranchId === accObj?.BranchId);
  const bankObj = banks.find(b => b.BankId === branchObj?.BankId);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setMessage("");
    setReceipt(null);

    if (!accObj) {
      setMessage("❌ Please select an account.");
      return;
    }

    const numericAmount = parseFloat(Number(amount).toFixed(2));

    if (isNaN(numericAmount) || numericAmount <= 0) {
      setMessage("❌ Please enter a valid positive amount.");
      return;
    }

    if (numericAmount > accObj.Balance) {
      setMessage("❌ Insufficient balance.");
      return;
    }

    const newBalance = parseFloat((accObj.Balance - numericAmount).toFixed(2));

    try {
      // STEP 1: UPDATE BALANCE
      const response = await fetch(`http://localhost:4000/accounts/${accObj.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Balance: newBalance }),
      });

      if (!response.ok) {
        setMessage("❌ Failed to update account.");
        return;
      }

      // STEP 2: ADD TRANSACTION
      const txnRes = await fetch("http://localhost:4000/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          TransactionType: "Withdrawal",
          Amount: numericAmount,
          AccountId: accObj.AccountId,
          TransactionDate: new Date().toISOString(),
        }),
      });

      const txnData = await txnRes.json();

      // STEP 3: SHOW RECEIPT MODAL
      setReceipt({
        transactionId: txnData.id,
        accountNo: accObj.AccountNo,
        amount: numericAmount,
        newBalance,
        bank: bankObj?.BankName,
        branch: branchObj?.BranchName,
        time: new Date().toLocaleString(),
      });

      setAmount("");
      setSelectedAccount("");

      // Refresh accounts list
      const accountsRes = await fetch("http://localhost:4000/accounts");
      const accountsData = await accountsRes.json();
      const userId = localStorage.getItem("userId");
      setAccounts(accountsData.filter(a => a.UserId === userId));

      // Show modal
      setTimeout(() => {
        const modal = new Modal(document.getElementById("withdrawReceiptModal"));
        modal.show();
      }, 100);

    } catch (err) {
      console.error(err);
      setMessage("❌ Withdrawal failed.");
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">Withdraw Amount</h2>

      <div className="card shadow p-4" style={{ maxWidth: "600px", margin: "auto" }}>
        <form onSubmit={handleWithdraw}>
          {/* SELECT ACCOUNT */}
          <div className="mb-3">
            <label className="form-label">Select Account</label>
            <select
              className="form-select"
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
            >
              <option value="">-- Select Account --</option>
              {accounts.map(acc => (
                <option key={acc.AccountId} value={acc.AccountId}>
                  {acc.AccountNo} — ₹{parseFloat(acc.Balance).toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          {/* AUTO-FILLED BANK + BRANCH */}
          {accObj && (
            <>
              <div className="mb-3">
                <label className="form-label">Bank</label>
                <input className="form-control" value={bankObj?.BankName || ""} disabled />
              </div>
              <div className="mb-3">
                <label className="form-label">Branch</label>
                <input className="form-control" value={branchObj?.BranchName || ""} disabled />
              </div>
            </>
          )}

          {/* AMOUNT */}
          <div className="mb-3">
            <label className="form-label">Withdraw Amount</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-danger w-100">Withdraw</button>
        </form>
      </div>

      {/* MESSAGE */}
      {message && (
        <div
          className={`alert mt-4 text-center ${message.startsWith("❌") ? "alert-danger" : "alert-success"}`}
        >
          {message}
        </div>
      )}

      {/* RECEIPT MODAL */}
      <div className="modal fade" id="withdrawReceiptModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content shadow">
            <div className="modal-header bg-danger text-white">
              <h5 className="modal-title">Withdrawal Receipt</h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body">
              {receipt && (
                <>
                  <p><strong>Transaction ID:</strong> {receipt.transactionId}</p>
                  <p><strong>Account No:</strong> {receipt.accountNo}</p>
                  <p><strong>Bank:</strong> {receipt.bank}</p>
                  <p><strong>Branch:</strong> {receipt.branch}</p>
                  <hr />
                  <p><strong>Withdraw Amount:</strong> ₹{receipt.amount.toFixed(2)}</p>
                  <p><strong>New Balance:</strong> <span className="text-success">₹{receipt.newBalance.toFixed(2)}</span></p>
                  <p><strong>Date & Time:</strong> {receipt.time}</p>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
