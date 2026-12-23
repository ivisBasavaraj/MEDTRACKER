import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Modal } from "react-bootstrap";
import "./sidenav.css";
import { AiOutlineAreaChart } from "react-icons/ai";
import { CgLogOut } from "react-icons/cg";
import { useLogout } from "../hooks/useLogout";
import { BsBellFill } from "react-icons/bs";
import { GiMedicines } from "react-icons/gi";
import { FaRegHospital, FaHeartbeat, FaRobot, FaUserCircle } from "react-icons/fa";
import { TbReport } from "react-icons/tb";
import { MdPersonSearch, MdDashboard } from "react-icons/md";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: <MdDashboard /> },
  { to: "/vitals", label: "Health Monitoring", icon: <FaHeartbeat /> },
  { to: "/reports", label: "Medical Reports", icon: <TbReport /> },
  { to: "/ai-analysis", label: "AI Report Analysis", icon: <FaRobot /> },
  { to: "/search", label: "Find Nearby Doctors", icon: <MdPersonSearch /> },
  { to: "/appointments", label: "Appointments", icon: <FaRegHospital /> },
  { to: "/profile", label: "Patient Profile", icon: <FaUserCircle /> },
  { to: "/charts", label: "Health Analytics", icon: <AiOutlineAreaChart /> },
  { to: "/alerts", label: "Emergency Alerts", icon: <BsBellFill /> },
  { to: "/medicines", label: "Medicines", icon: <GiMedicines /> },
];

const Sidenav = () => {
  const { logout } = useLogout();
  const location = useLocation();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate("/");
  };

  return (
    <>
      <aside className="sidenav">
        <Link to="/dashboard" className="sidenav-brand" onClick={scrollToTop}>
          <span className="sidenav-logo">
            <FaHeartbeat />
          </span>
          <div className="sidenav-brand-text">
            <span className="sidenav-brand-name">Cresta Health</span>
            <span className="sidenav-brand-sub">Health Monitor</span>
          </div>
        </Link>

        <nav className="sidenav-menu">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={scrollToTop}
                className={`sidenav-link ${isActive ? "active" : ""}`}
                title={item.label}
              >
                <span className="sidenav-icon">{item.icon}</span>
                <span className="sidenav-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidenav-footer">
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="sidenav-link sidenav-logout"
            title="Logout"
          >
            <span className="sidenav-icon">
              <CgLogOut />
            </span>
            <span className="sidenav-label">Logout</span>
          </button>
        </div>
      </aside>

      <Modal
        show={showLogoutModal}
        onHide={() => setShowLogoutModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirm Logout</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to log out of your Cresta Health account?
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setShowLogoutModal(false)}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirmLogout}>
            Logout
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Sidenav;
