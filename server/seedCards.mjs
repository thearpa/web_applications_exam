import sqlite3 from "sqlite3";
import { open } from "sqlite";

const db = await open({
  filename: "./stuffhappens.sqlite",
  driver: sqlite3.Database,
});

const cards = [
  {
    name: "Lose your passport abroad",
    image: "lost-passport.jpg",
    index: 95.0,
  },
  {
    name: "Emergency surgery in foreign country",
    image: "emergency-surgery.jpg",
    index: 94.0,
  },
  {
    name: "Stuck in airport for 36 hours",
    image: "airport-delay.jpg",
    index: 92.0,
  },
  { name: "Luggage lost entire trip", image: "lost-luggage.jpg", index: 90.0 },
  { name: "Caught in political riots", image: "riots.jpg", index: 89.0 },
  {
    name: "Hotel gives away your reservation",
    image: "no-reservation.jpg",
    index: 87.0,
  },
  { name: "Serious allergic reaction", image: "allergy.jpg", index: 85.0 },
  { name: "Arrested by mistake", image: "arrested.jpg", index: 83.0 },
  { name: "Miss your return flight", image: "missed-flight.jpg", index: 81.0 },
  { name: "Scammed by taxi driver", image: "scam-taxi.jpg", index: 79.0 },
  {
    name: "Food poisoning from street food",
    image: "food-poisoning.jpg",
    index: 77.0,
  },
  { name: "Hotel room infested with bugs", image: "bedbugs.jpg", index: 75.0 },
  { name: "Phone stolen first day", image: "phone-stolen.jpg", index: 73.0 },
  { name: "Severe sunburn", image: "sunburn.jpg", index: 70.0 },
  { name: "ATM eats your card", image: "atm-card.jpg", index: 68.0 },
  { name: "Stuck in storm on boat trip", image: "storm-boat.jpg", index: 65.0 },
  { name: "Twist your ankle", image: "ankle.jpg", index: 63.0 },
  { name: "Bus breaks down", image: "bus-break.jpg", index: 61.0 },
  { name: "Your tour guide disappears", image: "lost-guide.jpg", index: 59.0 },
  { name: "Lose your sunglasses", image: "lost-sunglasses.jpg", index: 57.0 },
  { name: "WiFi doesn’t work entire trip", image: "no-wifi.jpg", index: 55.0 },
  { name: "Credit card blocked", image: "card-blocked.jpg", index: 53.0 },
  { name: "Bitten by mosquito", image: "mosquito.jpg", index: 51.0 },
  { name: "Spill food on yourself", image: "spilled-food.jpg", index: 49.0 },
  { name: "Long customs queue", image: "customs.jpg", index: 47.0 },
  { name: "Hotel pool closed", image: "closed-pool.jpg", index: 45.0 },
  { name: "Missed a museum day", image: "missed-museum.jpg", index: 43.0 },
  { name: "Overbooked train", image: "train.jpg", index: 41.0 },
  { name: "Cold shower every day", image: "cold-shower.jpg", index: 39.0 },
  { name: "Luggage arrives late", image: "late-luggage.jpg", index: 37.0 },
  { name: "Small hotel room", image: "small-room.jpg", index: 35.0 },
  { name: "Forget your charger", image: "no-charger.jpg", index: 33.0 },
  { name: "No air conditioning", image: "no-ac.jpg", index: 31.0 },
  { name: "Language barrier", image: "language.jpg", index: 29.0 },
  { name: "Flight has no food", image: "no-food.jpg", index: 27.0 },
  { name: "Loud neighbor in hotel", image: "loud-neighbor.jpg", index: 25.0 },
  { name: "Overpriced souvenirs", image: "souvenirs.jpg", index: 23.0 },
  { name: "Rain entire day", image: "rain.jpg", index: 21.0 },
  { name: "Lose your map", image: "lost-map.jpg", index: 19.0 },
  { name: "Get sun in your eyes", image: "sun-eyes.jpg", index: 17.0 },
  { name: "Get mild rash", image: "rash.jpg", index: 15.0 },
  { name: "Forget towel", image: "no-towel.jpg", index: 13.0 },
  { name: "Jet lag", image: "jetlag.jpg", index: 11.0 },
  { name: "Forget your toothbrush", image: "no-toothbrush.jpg", index: 9.0 },
  { name: "Run out of battery", image: "battery.jpg", index: 7.0 },
  { name: "Lose a sock", image: "lost-sock.jpg", index: 5.0 },
  { name: "Step in puddle", image: "puddle.jpg", index: 3.0 },
  { name: "Drop your ice cream", image: "ice-cream.jpg", index: 2.0 },
  { name: "Get sand in shoes", image: "sand-shoes.jpg", index: 1.0 },
];

for (const card of cards) {
  await db.run(
    `INSERT INTO cards (name, imagepath, badluckindex) VALUES (?, ?, ?)`,
    [card.name, `${card.image}`, card.index]
  );
}

await db.close();
