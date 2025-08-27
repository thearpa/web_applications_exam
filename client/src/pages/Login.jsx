// client/src/components/LoginPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:3001/api/login", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    if (res.ok) {
      navigate("/game");
    } else {
      const text = await res.text();
      setError(text || "Login failed");
    }
  };
  return (
    <div className="flex flex-col items-center mt-10">
      <div className="bg-green-100 rounded-2xl p-10 shadow-lg mt-40">
        <h2 className="text-3xl mb-5">Login</h2>
        <form onSubmit={handleLogin} className="flex flex-col items-center">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="bg-amber-50 rounded-xl w-60 h-10 px-4 mb-4"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="bg-amber-50 rounded-xl w-60 h-10 px-4 mb-4"
            required
          />
          <button
            type="submit"
            className="bg-orange-200 hover:bg-orange-300 px-6 py-2 rounded-xl"
          >
            Login
          </button>
        </form>
        {error && <p className="text-red-600 mt-4">{error}</p>}
      </div>

      <button
        onClick={() => navigate("/")}
        className="mt-5 p-3 bg-emerald-800 text-white hover:bg-emerald-600 rounded-xl"
      >
        Go back to home page
      </button>
    </div>
  );
}

export default Login;
