import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Form, Row, Col } from "react-bootstrap";
import { FaArrowRight } from "react-icons/fa";
import { useRegister } from "../hooks/useRegister";
import Navbar from "../components/Navbar";
import authIllustration from "../assets/auth-illustration.jpg";
import "./auth.css";

export const Register = () => {
	const [name, setName] = useState("");
	const [age, setAge] = useState("");
	const [gender, setGender] = useState("");
	const [height, setHeight] = useState("");
	const [weight, setWeight] = useState("");
	const [email, setEmail] = useState("");
	const [pass, setPass] = useState("");
	const { register, error, isLoading } = useRegister();

	const handleSubmit = async (e) => {
		e.preventDefault();
		await register(email, pass, name, age, gender, height, weight);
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
							<h3>Create Account</h3>
							<p>Fill in your basic details to open your dashboard.</p>
						</div>

						<Form onSubmit={handleSubmit}>
							<Form.Group className="mb-3" controlId="registerName">
								<Form.Label>Full Name</Form.Label>
								<Form.Control
									type="text"
									placeholder="Enter full name"
									name="name"
									value={name}
									onChange={(e) => setName(e.target.value)}
									required
								/>
							</Form.Group>

							<Row className="g-2 mb-3">
								<Col xs={6}>
									<Form.Group controlId="registerAge">
										<Form.Label>Age</Form.Label>
										<Form.Control
											type="number"
											min="1"
											max="130"
											placeholder="Age"
											value={age}
											onChange={(e) => setAge(e.target.value)}
											required
										/>
									</Form.Group>
								</Col>
								<Col xs={6}>
									<Form.Group controlId="registerGender">
										<Form.Label>Gender</Form.Label>
										<Form.Select
											name="gender"
											value={gender}
											onChange={(e) => setGender(e.target.value)}
											required
										>
											<option value="">Select</option>
											<option value="male">Male</option>
											<option value="female">Female</option>
											<option value="other">Other</option>
										</Form.Select>
									</Form.Group>
								</Col>
							</Row>

							<Row className="g-2 mb-3">
								<Col xs={6}>
									<Form.Group controlId="registerHeight">
										<Form.Label>Height (cm)</Form.Label>
										<Form.Control
											type="number"
											min="30"
											max="260"
											placeholder="Optional"
											value={height}
											onChange={(e) => setHeight(e.target.value)}
										/>
									</Form.Group>
								</Col>
								<Col xs={6}>
									<Form.Group controlId="registerWeight">
										<Form.Label>Weight (kg)</Form.Label>
										<Form.Control
											type="number"
											min="1"
											max="400"
											placeholder="Optional"
											value={weight}
											onChange={(e) => setWeight(e.target.value)}
										/>
									</Form.Group>
								</Col>
							</Row>

							<Form.Group className="mb-3" controlId="registerEmail">
								<Form.Label>Email address</Form.Label>
								<Form.Control
									type="email"
									placeholder="name@example.com"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
								/>
							</Form.Group>

							<Form.Group className="mb-3" controlId="registerPassword">
								<Form.Label>Password</Form.Label>
								<Form.Control
									type="password"
									placeholder="Min 8 chars, upper, lower, number & symbol"
									value={pass}
									onChange={(e) => setPass(e.target.value)}
									required
								/>
							</Form.Group>

							{error && <div className="auth-error">{error}</div>}

							<button type="submit" className="auth-submit-btn mt-1" disabled={isLoading}>
								{isLoading ? "Creating account..." : "Create Account"}
								{!isLoading && <FaArrowRight />}
							</button>
						</Form>

						<div className="auth-switch">
							Already have an account? <Link to="/login">Sign in</Link>
						</div>
					</section>
				</div>
			</div>
		</>
	);
};

export default Register;
