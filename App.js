import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./Navbar";

// Components
import Home from "./Components/Home";
import AboutUs from "./Components/AboutUs";
import FAQs from "./Components/FAQs";
import ContactUs from "./Components/ContactUs";
import NotFound from "./Components/NotFound";
import Login from "./Components/Login";

// User Pages
import Deposit from './Components/Deposit';
import Withdraw from './Components/Withdraw';
import Transfer from './Components/Transfer';
import ViewAllAccounts from './Components/ViewAllAccounts';
import RequestNewAccount from './Components/RequestNewAccount';
import CloseAccount from './Components/CloseAccount';
import ViewTransactions from './Components/ViewTransactions';

// Admin Pages
import AdminLogin from './Components/AdminLogin';
import ViewAllBanks from './Components/ViewAllBanks';
import CreateNewBank from './Components/CreateNewBank';
import CloseBank from './Components/CloseBank';
import ViewAllBranches from './Components/ViewAllBranches';
import CreateNewBranch from './Components/CreateNewBranch';
import CloseBranch from './Components/CloseBranch';
import OnboardNewUsers from './Components/OnboardNewUsers';
import CloseUserAccounts from './Components/CloseUserAccounts';
import NoRequests from './Components/NoRequests';

// Protected Routes
import ProtectedRoute from './Components/ProtectedRoute';
import AdminProtectedRoute from './Components/AdminProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/aboutus" element={<AboutUs />} />
        <Route path="/faqs" element={<FAQs />} />
        <Route path="/contactus" element={<ContactUs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/adminlogin" element={<AdminLogin />} />

        {/* User-Protected Routes */}
        <Route path='/deposit' element={<ProtectedRoute><Deposit /></ProtectedRoute>} />
        <Route path='/withdraw' element={<ProtectedRoute><Withdraw /></ProtectedRoute>} />
        <Route path='/transfer' element={<ProtectedRoute><Transfer /></ProtectedRoute>} />
        <Route path='/viewtransactions' element={<ProtectedRoute><ViewTransactions /></ProtectedRoute>} />
        <Route path='/viewallaccounts' element={<ProtectedRoute><ViewAllAccounts /></ProtectedRoute>} />
        <Route path='/requestnewaccount' element={<ProtectedRoute><RequestNewAccount /></ProtectedRoute>} />
        <Route path='/closeaccount' element={<ProtectedRoute><CloseAccount /></ProtectedRoute>} />

        {/* Admin-Protected Routes */}
        <Route path='/viewallbanks' element={<AdminProtectedRoute><ViewAllBanks /></AdminProtectedRoute>} />
        <Route path='/createnewbank' element={<AdminProtectedRoute><CreateNewBank /></AdminProtectedRoute>} />
        <Route path='/closebank' element={<AdminProtectedRoute><CloseBank /></AdminProtectedRoute>} />
        <Route path='/viewallbranches' element={<AdminProtectedRoute><ViewAllBranches /></AdminProtectedRoute>} />
        <Route path='/createnewbranch' element={<AdminProtectedRoute><CreateNewBranch /></AdminProtectedRoute>} />
        <Route path='/closebranch' element={<AdminProtectedRoute><CloseBranch /></AdminProtectedRoute>} />
        <Route path='/onboardnewusers' element={<AdminProtectedRoute><OnboardNewUsers /></AdminProtectedRoute>} />
        <Route path='/closeuseraccounts' element={<AdminProtectedRoute><CloseUserAccounts /></AdminProtectedRoute>} />
        <Route path='/norequests' element={<AdminProtectedRoute><NoRequests /></AdminProtectedRoute>} />

        {/* 404 */}
        <Route path='*' element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
