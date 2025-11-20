import { NavLink } from "react-router-dom";
import { useAuth } from "./AuthContext";
import logo from './images/mesaverdelogo.jpg';

export default function Navbar() {
  const { isLoggedIn, isAdmin, logout } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg navbar-sunset-gradient px-3">
      <NavLink className="navbar-brand" to="/">
        <img src={logo} alt="logo" className="mvlogo" />
      </NavLink>

      {/* Toggler for mobile */}
      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarNav"
        aria-controls="navbarNav"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="navbarNav">
        <ul className="navbar-nav me-auto">
          <li className="nav-item"><NavLink className="nav-link" to="/">Home</NavLink></li>
          <li className="nav-item"><NavLink className="nav-link" to="/faqs">FAQs</NavLink></li>
          <li className="nav-item"><NavLink className="nav-link" to="/aboutus">About Us</NavLink></li>
          <li className="nav-item"><NavLink className="nav-link" to="/contactus">Contact Us</NavLink></li>

          {/* Show user menus only if logged in */}
          {isLoggedIn && !isAdmin && (
            <>
              <li className="nav-item"><NavLink className="nav-link" to="/viewtransactions">View Transactions</NavLink></li>

              {/* Services Dropdown */}
              <li className="nav-item dropdown">
                <a
                  className="nav-link dropdown-toggle"
                  href="#"
                  id="servicesDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Services
                </a>
                <ul className="dropdown-menu" aria-labelledby="servicesDropdown">
                  <li><NavLink className="dropdown-item" to="/deposit">Deposit</NavLink></li>
                  <li><NavLink className="dropdown-item" to="/withdraw">Withdraw</NavLink></li>
                  <li><NavLink className="dropdown-item" to="/transfer">Transfer</NavLink></li>
                </ul>
              </li>

              {/* Account Management Dropdown */}
              <li className="nav-item dropdown">
                <a
                  className="nav-link dropdown-toggle"
                  href="#"
                  id="accountDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Account Management
                </a>
                <ul className="dropdown-menu" aria-labelledby="accountDropdown">
                  <li><NavLink className="dropdown-item" to="/viewallaccounts">View All Accounts</NavLink></li>
                  <li><NavLink className="dropdown-item" to="/closeaccount">Close Account</NavLink></li>
                </ul>
              </li>
            </>
          )}

          {/* Show admin menus only if admin */}
          {isAdmin && (
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle"
                href="#"
                id="adminDropdown"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Admin
              </a>
              <ul className="dropdown-menu" aria-labelledby="adminDropdown">
                <li><NavLink className="dropdown-item" to="/viewallbanks">View Banks</NavLink></li>
                <li><NavLink className="dropdown-item" to="/createnewbank">Create Bank</NavLink></li>
                <li><NavLink className="dropdown-item" to="/closebank">Close Bank</NavLink></li>
                <li><NavLink className="dropdown-item" to="/viewallbranches">View Branches</NavLink></li>
                <li><NavLink className="dropdown-item" to="/createnewbranch">Create Branch</NavLink></li>
                <li><NavLink className="dropdown-item" to="/closebranch">Close Branch</NavLink></li>
                <li><NavLink className="dropdown-item" to="/onboardnewusers">Onboard Users</NavLink></li>
                <li><NavLink className="dropdown-item" to="/closeuseraccounts">Close User Accounts</NavLink></li>
                <li><NavLink className="dropdown-item" to="/norequests">Requests</NavLink></li>
              </ul>
            </li>
          )}
        </ul>

        {/* Right side - Login / Logout */}
        <ul className="navbar-nav ms-auto">
          {isLoggedIn ? (
            <li className="nav-item">
              <button className="btn btn-link nav-link" onClick={logout}>
                Logout
              </button>
            </li>
          ) : (
            <li className="nav-item"><NavLink className="nav-link" to="/login">Login</NavLink></li>
          )}
        </ul>
      </div>
    </nav>
  );
}
