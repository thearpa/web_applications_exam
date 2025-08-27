function GameSummary({ cards, outcome, onRestart }) {
  return (
    <div className="max-w-4xl mx-auto text-center mt-10 p-6 bg-gray-100 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">
        The game is over: {outcome === "win" ? "YOU WON!" : "YOU LOST"}
      </h2>

      <h3 className="text-xl font-semibold mb-4">Your cards:</h3>

      <div className="flex flex-wrap justify-center gap-6">
        {cards.map((card) => (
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
            <p className="text-sm text-gray-600">Index: {card.badluckindex}</p>
          </div>
        ))}
      </div>

      <button
        onClick={onRestart}
        className="mt-6 bg-blue-300 hover:bg-blue-400  px-6 py-2 rounded"
      >
        Start new game
      </button>
    </div>
  );
}

export default GameSummary;
