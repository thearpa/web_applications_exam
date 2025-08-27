import { useEffect, useState } from "react";
import Navbar from "./Navbar";

function ProfilePage() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/profile/history", {
          credentials: "include",
        });
        if (!res.ok) {
          throw new Error("Failed to fetch game history");
        }
        const data = await res.json();
        setGames(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) return <p className="text-center mt-6">Loading...</p>;
  if (error) return <p className="text-center text-red-600 mt-6">{error}</p>;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="p-10">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Your Game History
        </h1>

        {games.length === 0 ? (
          <p className="text-center text-gray-600">No completed games found.</p>
        ) : (
          games.map((game) => (
            <div
              key={game.gameId}
              className="mb-10 bg-gray-100 rounded p-4 shadow"
            >
              <h2 className="text-xl font-semibold mb-2">
                Game –{" "}
                {game.outcome
                  ? game.outcome.toUpperCase()
                  : "DID NOT FINISH GAME"}
              </h2>

              <p className="text-sm text-gray-500 mb-4">
                Start: {new Date(game.startTime).toLocaleString()}
                <br />
                End: {new Date(game.endTime).toLocaleString()}
              </p>

              <div className="flex flex-wrap gap-4 justify-center">
                {game.cards.map((card, idx) => (
                  <div
                    key={card.id + "-" + idx}
                    className="bg-white rounded shadow p-3 w-48 text-center"
                  >
                    <p className="font-medium mt-2">{card.name}</p>

                    {card.round === null ? (
                      <p className="text-xs text-gray-400">Initial card</p>
                    ) : (
                      <p
                        className={`text-xs mt-1 ${
                          card.won ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {card.won ? " Won" : " Lost"} – Round {card.round}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ProfilePage;
