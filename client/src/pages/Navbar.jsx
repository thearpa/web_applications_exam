import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const res = await fetch("http://localhost:3001/api/profile", {
        credentials: "include",
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    const res = await fetch("http://localhost:3001/api/logout", {
      method: "POST",
      credentials: "include",
    });

    if (res.ok) {
      setUser(null);
      navigate("/login");
    }
  };

  return (
    <nav className="top-0 bg-blue-100 px-6 py-4 flex justify-between items-center">
      <div>
        <button onClick={() => navigate("/")} className="font-bold text-xl">
          Stuff Happens
        </button>
      </div>

      {user ? (
        <div className="flex items-center gap-4">
          <button
            className=" bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded text-black p-5"
            onClick={() => navigate("/profile")}
          >
            {user.name}
          </button>
          <button
            onClick={handleLogout}
            className="bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded text-black p-5"
          >
            Log out
          </button>
        </div>
      ) : (
        <button
          onClick={() => navigate("/login")}
          className="bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded"
        >
          Log in
        </button>
      )}
    </nav>
  );
}

export default Navbar;
