import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Form } from "react-bootstrap";
import { FaArrowRight } from "react-icons/fa";
import { useLogin } from "../hooks/useLogin";
import Navbar from "../components/Navbar";
import authIllustration from "../assets/auth-illustration.jpg";
import "./auth.css";

export const Login = () => {
	const [email, setEmail] = useState("");
	const [pass, setPass] = useState("");
	const { login, error, isLoading } = useLogin();

	const handleSubmit = async (e) => {
		e.preventDefault();
		await login(email, pass);
	};

	return (
		<>
			<Navbar buttons={true} />
			<div className="auth-page">
				<div className="auth-card">
					<aside className="auth-brand-panel">
						<img
							src={authIllustration}
							alt="Doctor and patient with health monitoring icons"
							className="auth-illustration"
						/>
					</aside>

					<section className="auth-form-panel">
						<div className="auth-form-header">
							<h3>Sign In</h3>
							<p>Enter your account credentials to continue.</p>
						</div>

						<Form onSubmit={handleSubmit}>
							<Form.Group className="mb-3" controlId="loginEmail">
								<Form.Label>Email address</Form.Label>
								<Form.Control
									type="email"
									placeholder="name@example.com"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
								/>
							</Form.Group>

							<Form.Group className="mb-3" controlId="loginPassword">
								<Form.Label>Password</Form.Label>
								<Form.Control
									type="password"
									placeholder="Enter your password"
									value={pass}
									onChange={(e) => setPass(e.target.value)}
									required
								/>
							</Form.Group>

							{error && <div className="auth-error">{error}</div>}

							<button type="submit" className="auth-submit-btn mt-2" disabled={isLoading}>
								{isLoading ? "Signing in..." : "Sign In"}
								{!isLoading && <FaArrowRight />}
							</button>
						</Form>

						<div className="auth-switch">
							Don&apos;t have an account? <Link to="/register">Create one</Link>
						</div>
					</section>
				</div>
			</div>
		</>
	);
};

export default Login;
