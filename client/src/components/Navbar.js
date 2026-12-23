import React from "react";
import "./Navbar.css";
import { Link } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";
import { FaHeartbeat } from "react-icons/fa";
import { MdDashboard } from "react-icons/md";

const Navbar = (props) => {
	const { user } = useAuthContext();

	if (props.hideBrand && user) {
		return null;
	}

	return (
		<header className="nav-container">
			<div className="nav-inner">
				{!props.hideBrand && (
					<Link to={user ? "/dashboard" : "/"} className="nav-brand">
						<span className="nav-brand-icon">
							<FaHeartbeat />
						</span>
						<span className="nav-brand-text">Cresta Health</span>
					</Link>
				)}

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

					{props.buttons && user && !props.hideBrand && (
						<Link to="/dashboard" className="nav-btn nav-btn-primary">
							<MdDashboard />
							<span className="nav-btn-label">Go to Dashboard</span>
						</Link>
					)}
				</nav>
			</div>
		</header>
	);
};

export default Navbar;
