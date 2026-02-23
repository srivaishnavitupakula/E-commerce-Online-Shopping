import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/forgot-password.css";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const navigate = useNavigate();

    const handleSendLink = (e) => {
        e.preventDefault();
        
        if(!email) {
            alert("Please enter your email");
            return;
        }
        alert(`Reset link sent to ${email}`);
        navigate("/login");
    };

    const handleCancel = () => {
        navigate("/login");
    };

    return (
        <div className = "fg-container">
            <div className="fg-card">
                <button className="fg-close" onClick={() => navigate("/")}>
                     ×
                </button>
                <div className="fg-icon">✉</div>

                <h2>Forgot Password</h2>

                <p className="fg-text">Enter your email address 
                    and we'll send you a link to reset your password.
                </p>

                <form onSubmit = {handleSendLink}>
                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <button className="primary-button" type= "submit">
                        Send Reset Link
                    </button>
                    <button className="secondary-button"
                        type="button"
                        onClick={() => navigate("/")}
                    >
                        Cancel
                    </button>
                </form>
            </div>
        </div>
    );
}