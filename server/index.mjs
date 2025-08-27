// imports
import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import path from "path";
import { log } from "console";
// init express
const app = express();
const port = 3001;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

app.use(
  session({
    secret: "secret_key",
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());
app.use("/images", express.static(path.join(process.cwd(), "images")));

let db;

const init = async () => {
  db = await open({
    filename: "./stuffhappens.sqlite",
    driver: sqlite3.Database,
  });
  // activate the server
  app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
  });
};

//Passport config
passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await db.get(
        "SELECT * FROM users WHERE username = ?",
        username
      );
      if (!user) return done(null, false, { message: "User not found" });

      const match = await bcrypt.compare(password, user.passwordhash);
      if (!match) return done(null, false, { message: "Wrong password" });

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  })
);

passport.serializeUser((user, done) => done(null, user.id));

passport.deserializeUser(async (id, done) => {
  try {
    const user = await db.get("SELECT * FROM users WHERE id = ?", id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

//API routes

// LOGIN
app.post("/api/login", passport.authenticate("local"), (req, res) => {
  res.json({ message: "Logged in", user: req.user.username });
});

// LOGOUT
app.post("/api/logout", (req, res) => {
  req.logout(() => {
    res.json({ message: "Logged out" });
  });
});

// PROFILE
app.get("/api/profile", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({
      username: req.user.username,
      name: req.user.name,
    });
  } else {
    res.status(401).json({ error: "Not authenticated" });
  }
});

//Start new game
app.post("/api/game/start", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  req.session.game = null;

  try {
    const now = new Date().toISOString();

    const result = await db.run(
      `INSERT INTO games (userId, outcome, startTime) VALUES (?, NULL, ?)`,
      [req.user.id, now]
    );
    const gameId = result.lastID;

    // Get 3 random cards
    const initialCards = await db.all(`
      SELECT id, name, imagepath, badluckindex
      FROM cards
      ORDER BY RANDOM()
      LIMIT 3
    `);

    initialCards.sort((a, b) => a.badluckindex - b.badluckindex); // 🔁 Sortér stigende

    // Save session
    req.session.game = {
      gameId: gameId,
      playerCards: initialCards,
      discardedCardIds: [],
      currentCard: null,
      wrongGuesses: 0,
      round: 0,
      gameOver: false,
    };

    res.status(201).json({
      gameId: gameId,
      playerCards: initialCards,
    });

    for (const card of initialCards) {
      await db.run(
        `INSERT INTO game_cards (gameid, cardid, round, won)
     VALUES (?, ?, NULL, 1)`,
        [gameId, card.id]
      );
    }
  } catch (err) {
    console.error("Failed to start ga,e", err);
    res.status(500).json({ error: "Failed to start game" });
  }
});

//Next card
app.get("/api/game/next-card", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const game = req.session.game;

  if (!game || !game.playerCards) {
    return res.status(400).json({ error: "No active game in session" });
  }

  try {
    // Gather all used cards
    const excludeIds = [
      ...game.playerCards.map((c) => c.id),
      ...game.discardedCardIds,
      ...(game.currentCard ? [game.currentCard.id] : []),
    ];

    let sql = `
      SELECT id, name, imagepath, badluckindex
      FROM cards
    `;

    if (excludeIds.length > 0) {
      const placeholders = excludeIds.map(() => "?").join(",");
      sql += ` WHERE id NOT IN (${placeholders})`;
    }

    sql += ` ORDER BY RANDOM() LIMIT 1`;

    const newCard = await db.get(sql, excludeIds);

    if (!newCard) {
      return res.status(404).json({ error: "No more cards available" });
    }

    // Save as active card
    game.currentCard = newCard;
    req.session.game = game;

    res.json({
      id: newCard.id,
      name: newCard.name,
      imagePath: newCard.imagepath,
      badluckindex: newCard.badluckindex,
    });
  } catch (err) {
    console.error("Error in /next-card:", err);
    res.status(500).json({ error: "Database error" });
  }
});

//GUESS
app.post("/api/game/guess", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const game = req.session.game;
  if (!game || !game.currentCard) {
    return res.status(400).json({ error: "No active card to guess" });
  }

  const { position } = req.body;
  const currentCard = game.currentCard;

  try {
    const cards = game.playerCards;
    const index = currentCard.badluckindex;

    let isCorrect = false;

    if (position === 0 && index < cards[0].badluckindex) {
      isCorrect = true;
    } else if (
      position === cards.length &&
      index > cards[cards.length - 1].badluckindex
    ) {
      isCorrect = true;
    } else if (
      position > 0 &&
      position < cards.length &&
      index > cards[position - 1].badluckindex &&
      index < cards[position].badluckindex
    ) {
      isCorrect = true;
    }

    if (isCorrect) {
      game.playerCards.push(currentCard);
      game.playerCards.sort((a, b) => a.badluckindex - b.badluckindex);
    } else {
      game.wrongGuesses += 1;
      game.discardedCardIds.push(currentCard.id);
    }

    game.round = (game.round || 0) + 1;

    try {
      await db.run(
        `INSERT INTO game_cards (gameid, cardid, round, won)
       VALUES (?, ?, ?, ?)`,
        [game.gameId, currentCard.id, game.round, isCorrect ? 1 : 0]
      );
    } catch (err) {
      console.error("Feil ved logging til game_cards:", err);
    }

    game.currentCard = null;
    const gameOver = game.playerCards.length >= 6 || game.wrongGuesses >= 3;

    if (gameOver) {
      const outcome = game.playerCards.length >= 6 ? "win" : "loss";
      const endTime = new Date().toISOString();

      await db.run(`UPDATE games SET outcome = ?, endTime = ? WHERE id = ?`, [
        outcome,
        endTime,
        game.gameId,
      ]);
    }

    req.session.game = game;

    res.json({
      result: isCorrect ? "correct" : "wrong",
      card: {
        id: currentCard.id,
        name: currentCard.name,
        imagepath: currentCard.imagepath,
        badluckindex: currentCard.badluckindex,
        wrongGuesses: game.wrongGuesses,
      },

      playerCards: game.playerCards,
      wrongGuesses: game.wrongGuesses,
      gameOver,
      outcome: gameOver
        ? game.playerCards.length >= 6
          ? "win"
          : "loss"
        : null,
    });
  } catch (err) {
    console.error("Error in /game/guess:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

//DEMO GAME
app.get("/api/demo/start", async (req, res) => {
  try {
    const cards = await db.all(`
      SELECT id, name, imagepath, badluckindex
      FROM cards
      ORDER BY RANDOM()
      LIMIT 4
    `);

    const playerCards = cards
      .slice(0, 3)
      .sort((a, b) => a.badluckindex - b.badluckindex);
    const nextCard = cards[3];

    res.json({
      playerCards,
      nextCard,
    });
  } catch (err) {
    console.error("Demo-error:", err);
    res.status(500).json({ error: "Could not start demo" });
  }
});

//PROFILE HISTORY
app.get("/api/profile/history", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const userId = req.user.id;

    const games = await db.all(
      `SELECT id, outcome, starttime, endtime
       FROM games
       WHERE userid = ?
       ORDER BY datetime(starttime) DESC`,
      [userId]
    );

    const history = [];
    for (const game of games) {
      const cards = await db.all(
        `SELECT c.name, gc.won, gc.round
         FROM game_cards gc
         JOIN cards c ON gc.cardid = c.id
         WHERE gc.gameid = ?
         ORDER BY gc.round IS NULL, gc.round ASC`,
        [game.id]
      );

      history.push({
        gameId: game.id,
        outcome: game.outcome,
        startTime: game.starttime,
        endTime: game.endtime,
        cards,
      });
    }

    res.json(history);
  } catch (err) {
    console.error("Feil ved henting av historikk:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

init();
