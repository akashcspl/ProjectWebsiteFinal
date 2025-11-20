import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import Modal from 'bootstrap/js/dist/modal';

export default function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [banks, setBanks] = useState([]);

  const [sourceAccount, setSourceAccount] = useState("");
  const [destType, setDestType] = useState("internal"); // internal or external
  const [destAccount, setDestAccount] = useState("");
  const [destAccountNo, setDestAccountNo] = useState("");
  const [destBankId, setDestBankId] = useState("");
  const [destBranchId, setDestBranchId] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState(null);

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    const fetchData = async () => {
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
  }, [userId]);

  const sourceAccObj = accounts.find(a => a.AccountId === sourceAccount);
  const internalDestAccounts = accounts.filter(a => a.AccountId !== sourceAccount);

  const destBranchObj = branches.find(b => b.BranchId === destBranchId);
  const destBankObj = banks.find(b => b.BankId === destBankId);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setMessage("");
    setReceipt(null);

    if (!sourceAccObj) {
      setMessage("❌ Please select a source account.");
      return;
    }

    const numericAmount = parseFloat(Number(amount).toFixed(2));
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setMessage("❌ Please enter a valid positive amount.");
      return;
    }

    if (numericAmount > sourceAccObj.Balance) {
      setMessage("❌ Insufficient balance in source account.");
      return;
    }

    try {
      let destAccObj = null;
      let newDestBalance = 0;

      // Internal transfer
      if (destType === "internal") {
        if (!destAccount) {
          setMessage("❌ Please select a destination account.");
          return;
        }

        destAccObj = accounts.find(a => a.AccountId === destAccount);
        newDestBalance = parseFloat((destAccObj.Balance + numericAmount).toFixed(2));
      }

      // External transfer
      if (destType === "external") {
        if (!destAccountNo || !destBankId || !destBranchId) {
          setMessage("❌ Please fill all destination account details.");
          return;
        }
      }

      const newSourceBalance = parseFloat((sourceAccObj.Balance - numericAmount).toFixed(2));

      // Update source balance
      const sourceResp = await fetch(`http://localhost:4000/accounts/${sourceAccObj.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Balance: newSourceBalance }),
      });
      if (!sourceResp.ok) {
        setMessage("❌ Failed to update source account.");
        return;
      }

      // Add source transaction
      const txnResp = await fetch("http://localhost:4000/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          TransactionType: "Transfer Out",
          Amount: numericAmount,
          AccountId: sourceAccObj.AccountId,
          TransactionDate: new Date().toISOString(),
          ToAccount: destType === "internal" ? destAccObj.AccountNo : destAccountNo,
        }),
      });
      const txnData = await txnResp.json();

      // Update destination for internal transfer
      let destTxnData = null;
      if (destType === "internal") {
        const destResp = await fetch(`http://localhost:4000/accounts/${destAccObj.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ Balance: newDestBalance }),
        });
        if (!destResp.ok) throw new Error("Failed to update destination account");

        // Add destination transaction
        const destTxnResp = await fetch("http://localhost:4000/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            TransactionType: "Transfer In",
            Amount: numericAmount,
            AccountId: destAccObj.AccountId,
            TransactionDate: new Date().toISOString(),
            FromAccount: sourceAccObj.AccountNo,
          }),
        });
        destTxnData = await destTxnResp.json();
      }

      setReceipt({
        sourceAccountNo: sourceAccObj.AccountNo,
        destAccountNo: destType === "internal" ? destAccObj.AccountNo : destAccountNo,
        amount: numericAmount,
        sourceNewBalance: newSourceBalance,
        destNewBalance: destType === "internal" ? newDestBalance : null,
        destBank: destType === "external" ? destBankObj?.BankName : destBankObj?.BankName,
        destBranch: destType === "external" ? destBranchObj?.BranchName : destBranchObj?.BranchName,
        time: new Date().toLocaleString(),
      });

      // Clear form
      setAmount("");
      setSourceAccount("");
      setDestAccount("");
      setDestAccountNo("");
      setDestBankId("");
      setDestBranchId("");

      // Refresh accounts
      const accountsRes = await fetch("http://localhost:4000/accounts");
      const accountsData = await accountsRes.json();
      setAccounts(accountsData.filter(a => a.UserId === userId));

      // Show modal
      setTimeout(() => {
        const modal = new Modal(document.getElementById("transferReceiptModal"));
        modal.show();
      }, 100);

    } catch (err) {
      console.error(err);
      setMessage("❌ Transfer failed.");
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">Transfer Funds</h2>

      <div className="card shadow p-4" style={{ maxWidth: "600px", margin: "auto" }}>
        <form onSubmit={handleTransfer}>
          {/* SOURCE ACCOUNT */}
          <div className="mb-3">
            <label className="form-label">Select Source Account</label>
            <select
              className="form-select"
              value={sourceAccount}
              onChange={(e) => setSourceAccount(e.target.value)}
            >
              <option value="">-- Select Account --</option>
              {accounts.map(acc => (
                <option key={acc.AccountId} value={acc.AccountId}>
                  {acc.AccountNo} — ₹{parseFloat(acc.Balance).toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          {/* DESTINATION TYPE */}
          <div className="mb-3">
            <label className="form-label">Destination Type</label>
            <select
              className="form-select"
              value={destType}
              onChange={(e) => setDestType(e.target.value)}
            >
              <option value="internal">Internal (My Accounts)</option>
              <option value="external">External</option>
            </select>
          </div>

          {/* INTERNAL DESTINATION */}
          {destType === "internal" && internalDestAccounts.length > 0 && (
            <div className="mb-3">
              <label className="form-label">Select Destination Account</label>
              <select
                className="form-select"
                value={destAccount}
                onChange={(e) => setDestAccount(e.target.value)}
              >
                <option value="">-- Select Account --</option>
                {internalDestAccounts.map(acc => (
                  <option key={acc.AccountId} value={acc.AccountId}>
                    {acc.AccountNo} — ₹{parseFloat(acc.Balance).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* EXTERNAL DESTINATION */}
          {destType === "external" && (
            <>
              <div className="mb-3">
                <label className="form-label">Destination Account Number</label>
                <input
                  type="text"
                  className="form-control"
                  value={destAccountNo}
                  onChange={(e) => setDestAccountNo(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Bank</label>
                <select
                  className="form-select"
                  value={destBankId}
                  onChange={(e) => setDestBankId(e.target.value)}
                  required
                >
                  <option value="">-- Select Bank --</option>
                  {banks.map(b => (
                    <option key={b.BankId} value={b.BankId}>{b.BankName}</option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Branch</label>
                <select
                  className="form-select"
                  value={destBranchId}
                  onChange={(e) => setDestBranchId(e.target.value)}
                  required
                >
                  <option value="">-- Select Branch --</option>
                  {branches.map(b => (
                    <option key={b.BranchId} value={b.BranchId}>{b.BranchName}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* AMOUNT */}
          <div className="mb-3">
            <label className="form-label">Amount</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary w-100">Transfer</button>
        </form>
      </div>

      {/* MESSAGE */}
      {message && (
        <div className={`alert mt-4 text-center ${message.startsWith("❌") ? "alert-danger" : "alert-success"}`}>
          {message}
        </div>
      )}

      {/* RECEIPT MODAL */}
      <div className="modal fade" id="transferReceiptModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content shadow">
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title">Transfer Receipt</h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body">
              {receipt && (
                <>
                  <p><strong>From Account:</strong> {receipt.sourceAccountNo}</p>
                  <p><strong>To Account:</strong> {receipt.destAccountNo}</p>
                  {receipt.destBank && <p><strong>Bank:</strong> {receipt.destBank}</p>}
                  {receipt.destBranch && <p><strong>Branch:</strong> {receipt.destBranch}</p>}
                  <hr />
                  <p><strong>Amount:</strong> ₹{receipt.amount.toFixed(2)}</p>
                  <p><strong>New Source Balance:</strong> ₹{receipt.sourceNewBalance.toFixed(2)}</p>
                  {receipt.destNewBalance && <p><strong>New Destination Balance:</strong> ₹{receipt.destNewBalance.toFixed(2)}</p>}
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
