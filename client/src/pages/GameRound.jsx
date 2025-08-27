import { useState, useEffect, useRef } from "react";

function GameRound({ playerCards, onUpdate }) {
  const [nextCard, setNextCard] = useState(null);
  const [guessResult, setGuessResult] = useState(null);
  const [guessMade, setGuessMade] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [timerActive, setTimerActive] = useState(false);
  const resultRef = useRef(null);

  const fetchNextCard = async () => {
    try {
      const res = await fetch("http://localhost:3001/api/game/next-card", {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Could not get next card");
      }

      const card = await res.json();
      setNextCard(card);
      setGuessResult(null);
      setGuessMade(false);
      setTimeLeft(30);
      setTimerActive(true);
    } catch (err) {
      console.error("Error getting next card", err);
    }
  };

  useEffect(() => {
    if (!timerActive) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timerActive]);

  useEffect(() => {
    if (guessResult && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [guessResult]);

  const handleGuess = async (position) => {
    setTimerActive(false);
    setGuessMade(true);
    try {
      const res = await fetch("http://localhost:3001/api/game/guess", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ position }),
      });

      const data = await res.json();
      setGuessResult(data);
      onUpdate(data);
    } catch (err) {
      console.error("Feil ved gjetting", err);
    }
  };

  const handleTimeout = () => {
    setTimerActive(false);
    setGuessMade(true);
    setGuessResult({ result: "timeout", card: null });
    onUpdate({
      playerCards,
      gameOver: false,
      outcome: null,
      wrongGuesses: null,
    });
  };

  return (
    <div className="bg-yellow-50 p-6 rounded-lg mx-auto mt-6">
      {!nextCard && (
        <div className="text-center">
          <button
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded"
            onClick={fetchNextCard}
          >
            Draw next card
          </button>
        </div>
      )}

      {nextCard && (
        <>
          <div className="bg-white p-4 rounded shadow text-center mb-6 max-w-sm mx-auto">
            <img
              src={`http://localhost:3001/images/${nextCard.imagePath}`}
              alt={nextCard.name}
              className="w-40 mx-auto"
            />
            <p className="font-semibold mt-2">{nextCard.name}</p>
            <p className="text-lg font-bold mt-2">Time left: {timeLeft}s</p>
          </div>

          <div className="flex flex-wrap flex-row justify-center mt-6">
            {Array.from({ length: playerCards.length + 1 }).map((_, index) => (
              <div key={index} className="flex items-center">
                <button
                  onClick={() => handleGuess(index)}
                  className="mb-2 bg-gray-600 hover:bg-gray-700 text-white px-2 py-1 w-20 rounded"
                  disabled={guessMade}
                >
                  Place here
                </button>

                {index < playerCards.length && (
                  <div className="bg-red-50 p-3 m-3 rounded shadow w-44 h-44 text-center flex flex-col justify-between">
                    <img
                      src={`http://localhost:3001/images/${playerCards[index].imagepath}`}
                      alt={playerCards[index].imagepath}
                      className="w-24 mx-auto"
                    />
                    <p className="text-sm mt-1">{playerCards[index].name}</p>
                    <p className="text-xs text-gray-500">
                      (index: {playerCards[index].badluckindex})
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {guessResult && (
        <div ref={resultRef} className="mt-6 text-center">
          {guessResult.result === "timeout" ? (
            <>
              <h3 className="text-red-700 text-lg font-bold">Time's up!</h3>
              <p className="text-sm text-gray-500 mt-2">
                You didn't place the card in time. It was discarded.
              </p>
            </>
          ) : (
            <>
              <h3
                className={`text-lg font-semibold ${
                  guessResult.result === "correct"
                    ? "text-green-700"
                    : "text-red-700"
                }`}
              >
                {guessResult.result === "correct"
                  ? "You placed the card correct!"
                  : "You placed the card wrongly"}
              </h3>
            </>
          )}

          <button
            onClick={fetchNextCard}
            className="mt-4 bg-emerald-600 hover:bg-emerald-800 text-white px-4 py-2 rounded"
          >
            Draw new card
          </button>
        </div>
      )}
    </div>
  );
}

export default GameRound;
