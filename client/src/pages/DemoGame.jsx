import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

function DemoGame() {
  const [playerCards, setPlayerCards] = useState([]);
  const [nextCard, setNextCard] = useState(null);
  const [result, setResult] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [timerActive, setTimerActive] = useState(false);
  const resultRef = useRef(null);
  const navigate = useNavigate();

  const startDemo = async () => {
    try {
      const res = await fetch("http://localhost:3001/api/demo/start", {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        console.error("Could not start demo game");
        return;
      }

      const data = await res.json();
      setPlayerCards(data.playerCards);
      setNextCard(data.nextCard);
      setResult(null);
      setShowSummary(false);
      setTimeLeft(30);
      setTimerActive(true);
    } catch (err) {
      console.error("Error starting demo game:", err);
    }
  };

  useEffect(() => {
    startDemo();
  }, []);

  useEffect(() => {
    if (!timerActive || result) return;
    if (timeLeft === 0) {
      setResult({ correct: false });
      setShowSummary(true);
      setTimerActive(false);
      return;
    }
    const timerId = setTimeout(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearTimeout(timerId);
  }, [timeLeft, timerActive, result]);

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [result]);

  const handleGuess = (position) => {
    if (!nextCard || result) return;

    const index = nextCard.badluckindex;
    let correct = false;

    if (position === 0 && index < playerCards[0].badluckindex) {
      correct = true;
    } else if (
      position === playerCards.length &&
      index > playerCards[playerCards.length - 1].badluckindex
    ) {
      correct = true;
    } else if (
      position > 0 &&
      index > playerCards[position - 1].badluckindex &&
      index < playerCards[position].badluckindex
    ) {
      correct = true;
    }

    if (correct) {
      const updated = [...playerCards];
      updated.splice(position, 0, nextCard);
      setPlayerCards(updated);
    }

    setResult({ correct });
    setShowSummary(true);
    setTimerActive(false);
  };

  if (!nextCard) return <p className="text-center mt-10">Loading demo...</p>;

  if (showSummary) {
    return (
      <div className="p-6 text-center mx-auto">
        <h2 className="text-2xl font-bold mb-4">
          {result.correct
            ? "You placed the card correctly!"
            : " Wrong placement or time expired"}
        </h2>
        <p className="mb-6">Here’s your final card order:</p>

        <div className="flex flex-wrap justify-center gap-6">
          {playerCards.map((card) => (
            <div
              key={card.id}
              className="bg-white p-4 rounded shadow w-48 text-center"
            >
              <img
                src={`http://localhost:3001/images/${card.imagepath}`}
                alt={card.name}
                className="w-24 h-24 object-cover mx-auto mb-2"
              />
              <p className="font-semibold">{card.name}</p>
              <p className="text-sm text-gray-600">
                Index: {card.badluckindex}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="bg-gray-600 hover:bg-gray-800 text-white px-5 py-2 rounded"
          >
            Back to homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="p-2 text-center mx-auto">
        <h1 className="p-5 text-2xl font-bold">Stuff Happens</h1>

        <p className="text-center text-xl font-bold mb-4">
          Place the new card, based on what you think the unlucky index is:
        </p>
        <p className="text-l p-3">
          You have one chance to guess correctly before the timer runs out
        </p>

        <p className="text-xl text-center">Your cards:</p>
        {Array.isArray(playerCards) && playerCards.length > 0 ? (
          <ul className="flex flex-wrap gap-6 justify-center p-6">
            {playerCards.map((card) => (
              <li
                key={card.id}
                className="bg-red-50 p-4 w-60 rounded-lg shadow-md flex flex-col justify-between text-center"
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
        <div className="bg-amber-50 pt-2">
          <div className="bg-white p-4 rounded shadow text-center mb-6 max-w-sm mx-auto">
            <img
              src={`http://localhost:3001/images/${nextCard.imagepath}`}
              alt={nextCard.name}
              className="w-40 mx-auto"
            />
            <p className="mt-2 font-semibold">{nextCard.name}</p>
            <p className="text-xl">Time left: {timeLeft}s</p>
          </div>

          <div className="flex flex-wrap flex-row justify-center mt-6">
            {Array.from({ length: playerCards.length + 1 }).map((_, index) => (
              <div key={index} className="flex items-center">
                <button
                  onClick={() => handleGuess(index)}
                  className="mb-2 bg-gray-600 hover:bg-gray-700 text-white p-3 rounded"
                  disabled={!!result}
                >
                  Place here
                </button>
                {index < playerCards.length && (
                  <div className="bg-red-50 p-3 m-3 rounded shadow w-44 h-44 text-center flex flex-col justify-between">
                    <img
                      src={`http://localhost:3001/images/${playerCards[index].imagepath}`}
                      alt={playerCards[index].name}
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
        </div>
      </div>
    </div>
  );
}

export default DemoGame;
