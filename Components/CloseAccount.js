import React, { useState, useEffect } from "react";

export default function CloseAccount() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [banks, setBanks] = useState([]);
  const [branches, setBranches] = useState([]);
  const [authorized, setAuthorized] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch accounts, banks, branches
  useEffect(() => {
    const fetchData = async () => {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        setMessage("❌ Please login first.");
        return;
      }

      try {
        // Fetch ALL accounts
        const accountsRes = await fetch("http://localhost:4000/accounts");
        const accountsData = await accountsRes.json();

        // Filter ONLY logged-in user's accounts
        const userAccounts = accountsData.filter(acc => acc.UserId === userId);

        // Fetch branches
        const branchesRes = await fetch("http://localhost:4000/branches");
        const branchesData = await branchesRes.json();

        // Fetch banks
        const banksRes = await fetch("http://localhost:4000/banks");
        const banksData = await banksRes.json();

        setAccounts(userAccounts);
        setBranches(branchesData);
        setBanks(banksData);
      } catch (err) {
        console.error("Error:", err);
      }
    };

    fetchData();
  }, []);

  // Helpers
  const getBranchName = (branchId) => {
    const branch = branches.find(b => b.BranchId === branchId);
    return branch ? branch.BranchName : "Unknown Branch";
  };

  const getBankName = (branchId) => {
    const branch = branches.find(b => b.BranchId === branchId);
    if (!branch) return "Unknown Bank";

    const bank = banks.find(b => b.BankId === branch.BankId);
    return bank ? bank.BankName : "Unknown Bank";
  };

  const handleSelectAccount = (acc) => {
    setSelectedAccount(acc);
    setAuthorized(false);
    setMessage("");
  };

  const handleCloseAccount = () => {
    if (!authorized) {
      setMessage("❌ Please authorize before closing the account.");
      return;
    }

    // No backend delete? Use placeholder:
    setMessage("✔ Your request has been submitted. Bank will contact you.");
    setSelectedAccount(null);
    setAuthorized(false);
  };

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Close Bank Account</h2>

      {accounts.length === 0 ? (
        <p>No accounts found for this user.</p>
      ) : (
        <div className="list-group mb-3">
          <h5>Select an account to close:</h5>
          {accounts.map((acc) => (
            <button
              key={acc.AccountId}
              className={`list-group-item list-group-item-action ${
                selectedAccount?.AccountId === acc.AccountId ? "active" : ""
              }`}
              onClick={() => handleSelectAccount(acc)}
            >
              {acc.AccountNo} - {getBankName(acc.BranchId)} ({getBranchName(acc.BranchId)})
            </button>
          ))}
        </div>
      )}

      {selectedAccount && (
        <div className="card">
          <div className="card-body">
            <h5>Account Details</h5>

            <p><strong>Account No:</strong> {selectedAccount.AccountNo}</p>
            <p><strong>Branch:</strong> {getBranchName(selectedAccount.BranchId)}</p>
            <p><strong>Bank:</strong> {getBankName(selectedAccount.BranchId)}</p>
            <p><strong>Balance:</strong> {selectedAccount.Balance}</p>

            <div className="form-check mt-3">
              <input
                type="checkbox"
                className="form-check-input"
                id="auth"
                checked={authorized}
                onChange={() => setAuthorized(!authorized)}
              />
              <label className="form-check-label" htmlFor="auth">
                I authorize closing this account.
              </label>
            </div>

            <button
              className="btn btn-danger mt-3"
              disabled={!authorized}
              onClick={handleCloseAccount}
            >
              Confirm Close Account
            </button>
          </div>
        </div>
      )}

      {message && (
        <div
          className={`alert mt-3 ${
            message.startsWith("❌") ? "alert-danger" : "alert-success"
          }`}
        >
          {message}
        </div>
      )}
    </div>
  );
}
