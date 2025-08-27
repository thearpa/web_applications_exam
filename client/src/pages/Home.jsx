import { useNavigate } from "react-router-dom";
function Home() {
  const navigate = useNavigate();

  return (
    <div>
      <h1 className="text-5xl p-20"> Stuff Happens </h1>
      <p className="m-5">Guess the unlucky score </p>

      <button
        className="m-5 bg-yellow-50 hover:bg-yellow-100 rounded shadow"
        onClick={() => navigate("/login")}
      >
        Log in
      </button>
      <button
        onClick={() => navigate("/demogame")}
        className="bg-yellow-50 hover:bg-yellow-100 px-4 py-2 rounded shadow"
      >
        Try demo as guest
      </button>
    </div>
  );
}

export default Home;
