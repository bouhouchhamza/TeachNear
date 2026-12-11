import { useState } from "react";
import { loginUser } from "../services/auth.service.js";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth.js";
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();
  async function handelSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await loginUser(email, password);
      login(data);
      if (data.user.role === "client") {
        navigate("/client");
      } else if (data.user.role === "technicien") {
        navigate("/technician");
      }
    } catch (error) {
      setError(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div>
      <h1>TeachNear</h1>
      {error && <p>{error}</p>}
      <form onSubmit={handelSubmit}>
        <div>
          <label htmlFor="email">Email</label>
          <input
            type="email"
            name="email"
            value={email}
            id="email"
            onChange={(e) => setEmail(e.target.value)}
            placeholder="entre your Email"
          />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            name="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="entre your Password"
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "loading..." : "login"}
        </button>
      </form>
    </div>
  );
}
