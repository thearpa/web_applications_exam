import { useState, useEffect, useRef } from "react";
import Navbar from "./Navbar";
import GameRound from "./GameRound";
import GameSummary from "./GameSummary";

function Game() {
  const [, setGameId] = useState(null);
  const [cards, setCards] = useState([]);
  const [roundKey, setRoundKey] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const [, setWrongGuesses] = useState(0);
  const hasStarted = useRef(false);

  const startGame = async () => {
    try {
      const res = await fetch("http://localhost:3001/api/game/start", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        console.error("Could not start new game");
        return;
      }

      const data = await res.json();
      setGameId(data.gameId);
      setCards(data.playerCards);
      setWrongGuesses(0);
      setGameOver(false);
      setOutcome(null);
      setRoundKey(0);
    } catch (err) {
      console.error("Error staring new game:", err);
    }
  };

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      startGame();
    }
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div m-3>
        <h1 className="p-5 text-2xl font-bold">Stuff Happens</h1>

        <p className="text-center text-xl font-bold mb-4">
          Place the new card, based on what you think the unlucky index is:
        </p>
        <p className="text-l p-3">
          You win when you have 6 cards, and loose if you guess wrong 3 times
        </p>

        <p className="text-xl  text-center">Your cards:</p>
        {Array.isArray(cards) && cards.length > 0 ? (
          <ul className="flex flex-wrap gap-6 justify-center p-6">
            {cards.map((card) => (
              <li
                key={card.id}
                className="bg-red-50 p-4 w-60  rounded-lg shadow-md flex flex-col justify-between text-center"
              >
                <img
                  src={`http://localhost:3001/images/${card.imagepath}`}
                  alt={card.name}
                  width="100"
                  className="mx-auto"
                />
                <p className="mt-2">{card.name}</p>
                <p className="text-sm text-gray-500">
                  Bad luck index: {card.badluckindex}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-gray-500">No cards to show</p>
        )}

        {gameOver ? (
          <GameSummary cards={cards} outcome={outcome} onRestart={startGame} />
        ) : (
          <GameRound
            key={roundKey}
            playerCards={cards}
            onUpdate={(data) => {
              const sorted = [...data.playerCards].sort(
                (a, b) => a.badluckindex - b.badluckindex
              );

              setCards(sorted);
              setWrongGuesses(data.wrongGuesses);

              if (data.gameOver) {
                setGameOver(true);
                setOutcome(data.outcome);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}

export default Game;
