// create-user.mjs
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import bcrypt from "bcrypt";

const createUser = async () => {
  const db = await open({
    filename: "./stuffhappens.sqlite",
    driver: sqlite3.Database,
  });

  const username = "";
  const name = "";
  const plainPassword = "";

  const hash = await bcrypt.hash(plainPassword, 10);

  await db.run(
    `INSERT INTO users (username, name, passwordhash)
     VALUES (?, ?, ?)`,
    [username, name, hash]
  );
};

createUser();
