import React from "react";
import "./Navbar.css";
import { Link } from "react-router-dom";
import { useLogout } from "../hooks/useLogout";
import { useAuthContext } from "../hooks/useAuthContext";
import { FiLogOut } from "react-icons/fi";
import { MdDashboard } from "react-icons/md";
import { BsLayoutTextSidebarReverse } from "react-icons/bs";
import { FaHeartbeat } from "react-icons/fa";

const Navbar = (props) => {
	const { logout } = useLogout();
	const { user } = useAuthContext();

	const handleClick = () => {
		logout();
	};

	return (
		<header className="nav-container">
			<div className="nav-inner">
				<Link to="/" className="nav-brand">
					<span className="nav-brand-icon">
						<FaHeartbeat />
					</span>
					<span className="nav-brand-text">Cresta Health</span>
				</Link>

				<nav className="nav-actions">
					{props.buttons && !user && (
						<>
							<Link to="/login" className="nav-btn nav-btn-outline">
								Sign In
							</Link>
							<Link to="/register" className="nav-btn nav-btn-primary">
								Get Started
							</Link>
						</>
					)}

					{props.buttons && user && (
						<>
							{props.LogButton && (
								<Link to="/logs" className="nav-btn nav-btn-outline" title="Medicine Logs">
									<BsLayoutTextSidebarReverse />
									<span className="nav-btn-label">Logs</span>
								</Link>
							)}
							<Link to="/dashboard" className="nav-btn nav-btn-primary" id="to-dashboard">
								<MdDashboard />
								<span className="nav-btn-label">Dashboard</span>
							</Link>
							<button type="button" className="nav-btn nav-btn-ghost" id="to-logout" onClick={handleClick}>
								<FiLogOut />
								<span className="nav-btn-label">Log out</span>
							</button>
						</>
					)}
				</nav>
			</div>
		</header>
	);
};

export default Navbar;
