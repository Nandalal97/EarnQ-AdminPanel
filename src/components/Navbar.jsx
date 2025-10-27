import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from 'sweetalert2';
import { logoutAdmin } from '../utils/logout';
const Navbar = () => {
  const [isSidebarClosed, setIsSidebarClosed] = useState(false);
  
  const location = useLocation();

  const navigate = useNavigate();

   const handleLogout = () => {
    Swal.fire({
      title: 'Logout?',
      text: 'Are you sure you want to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      customClass: {
        popup: 'small-alert', // Optional: custom small size
          confirmButton: 'swal2-confirm-custom',
    cancelButton: 'swal2-cancel-custom'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        logoutAdmin(navigate);
      }
    });
  };


  useEffect(() => {
    if (window.innerWidth < 768) {
      setIsSidebarClosed(true);
    }
  }, []);

  const toggleSidebar = () => {
    setIsSidebarClosed(!isSidebarClosed);
  };

  return (
    <>
      {/* Sidebar */}
      <div className={`sidebar ${isSidebarClosed ? "closed d-none d-md-block" : ""}`} style={{ width: isSidebarClosed ? "0" : "250px" }}>
        <ul className="nav flex-column">
          <li className="nav-item">
          <Link to="/" className={`nav-link ${location.pathname === "/" ? "active" : ""}`}>
              <i className="bi bi-grid"></i> Dashboard
            </Link>
          </li>
        
          <li className="nav-item">
          <Link to="/users" className={`nav-link ${location.pathname === "/users" ? "active" : ""}`}>
          <i className="bi bi-people"></i> User
            </Link>
          </li>
          <li className="nav-item">
          <Link to="/subcription" className={`nav-link ${location.pathname === "/subcription" ? "active" : ""}`}>
          <i className="bi bi-activity"></i> Subcription
            </Link>
          </li>
         
          {/* <li className="nav-item">
            <Link to="/about" className={`nav-link ${location.pathname === "/about" ? "active" : ""}`}>
              <i className="bi bi-calendar"></i> About
            </Link>
          </li> */}
          
          <li className="nav-item">
            <Link to="/contest" className={`nav-link ${location.pathname === "/contest" ? "active" : ""}`}>
             <i className="bi bi-trophy"></i> Contest
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/talent" className={`nav-link ${location.pathname === "/talent" ? "active" : ""}`}>
             <i class="bi bi-award"></i> Talent Search
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/affiliate" className={`nav-link ${location.pathname === "/affiliate" ? "active" : ""}`}>
             <i class="bi bi-diagram-3"></i>Affiliate
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/contact" className={`nav-link ${location.pathname === "/contact" ? "active" : ""}`}>
              <i className="bi bi-envelope"></i> Contact
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/questions" className={`nav-link ${location.pathname === "/questions" ? "active" : ""}`}>
               <i className="bi bi-question-circle"></i> Questions
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/books" className={`nav-link ${location.pathname === "/books" ? "active" : ""}`}>
               <i className="bi bi-book"></i> books
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/current-affairs" className={`nav-link ${location.pathname === "/current-affairs" ? "active" : ""}`}>
              <i class="bi bi-globe"></i>Current Affairs
            </Link>
          </li>
          {/* <li className="nav-item">
            <Link to="#patientsMenu" className="nav-link d-flex" data-bs-toggle="collapse">
              <i className="bi bi-question-circle"></i> Questions
              <i className="bi bi-chevron-down ms-auto dropdown-toggle-icon"></i>
            </Link>
            <div className="collapse" id="patientsMenu">
              <ul className="nav flex-column ms-3">
                <li><Link to="questions" className={`nav-link ${location.pathname === "/questions" ? "active" : ""}`}>All Questions</Link></li>
                <li><Link to="/add-question" className={`nav-link ${location.pathname === "/add-question" ? "active" : ""}`}>Add Question</Link></li>
              </ul>
            </div>
          </li>
           */}
          {/* <li className="nav-item">
            <Link to="#contestList" className="nav-link d-flex" data-bs-toggle="collapse">
              <i className="bi bi-file-earmark-bar-graph"></i> Contest
              <i className="bi bi-chevron-down ms-auto dropdown-toggle-icon"></i>
            </Link>
            <div className="collapse" id="contestList">
              <ul className="nav flex-column ms-3">
                <li><Link to="/contest" className={`nav-link ${location.pathname === "/contest" ? "active" : ""}`}>Contests</Link></li>
                <li><Link to="/contest/add-contest" className={`nav-link ${location.pathname === "/contest/add-contest" ? "active" : ""}`}>Add Contest</Link></li>
                <li><Link to="/contest/add-question" className={`nav-link ${location.pathname === "/contest/add-question" ? "active" : ""}`}>Add Questions</Link></li>
              </ul>
            </div>
          </li> */}
          
          <li className="nav-item">
            <Link to="/report" className={`nav-link ${location.pathname === "/report" ? "active" : ""}`}>
            <i className="bi bi-bar-chart-line"></i>Report
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/Withdrawals" className={`nav-link ${location.pathname === "/Withdrawals" ? "active" : ""}`}>
              <i className="bi bi-bank"></i>Withdraw
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin" className={`nav-link ${location.pathname === "/admin" ? "active" : ""}`}>
              <i className="bi bi-people"></i>Admin
            </Link>
          </li>
        </ul>
        <div className="sidebar-footer">
          <span>&copy; EarnQ 2025</span><br />
          <span>Version: 1.0.0</span>
        </div>
      </div>

      {/* Topbar */}
      <div className="topbar">
        <div>
          <span className="toggleIcon" onClick={toggleSidebar} id="toggleSidebar">
            <i className="bi bi-list"></i>
          </span>
          <span className="fw-bold ms-2 logo">EarnQ</span>
        </div>
        <div className="dropdown">
          <span className="userDropdown" type="button" id="userDropdown" data-bs-toggle="dropdown">
            <i className="bi bi-person-circle"></i>
          </span>
          <ul className="dropdown-menu dropdown-menu-end">
            <li><Link className="dropdown-item" to="#"><i className="bi bi-person"></i> Profile</Link></li>
            <li><Link className="dropdown-item" to="#"><i className="bi bi-gear"></i> Settings</Link></li>
            <li><hr className="dropdown-divider" /></li>
            <li><span className="dropdown-item text-danger cursor-pointer" onClick={handleLogout}><i className="bi bi-box-arrow-right"></i> Logout</span></li>
          </ul>
        </div>
      </div>
    </>
  );
};

export default Navbar;
