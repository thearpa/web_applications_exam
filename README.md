[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/ArqHNgsV)
# Exam #1: "Stuff Happens"
## Student: s334908 PAULSEN THEA 

## React Client Application Routes

- Route `/`: Home page. Here you can log in or play demo game
- Route `/game`: Where you play the game. Get 3 initial cards, and you have to guess the next. Have to be logged in to see this.
- Route `/login`: Login page. 
- Route `/profile`: Profile page. See game history. Have to be logged in to see it.
- Route `/demogame`: Where you play demo game. 


## API Server

- POST `/api/login`
  - Request:
  "username": "user1",
  "password": "secret"
  - Response: 
  "message": "Logged in",
  "user": "user1"

- POST `/api/logout`
  - Request : none
  - Response:  "message": "Logged out"

- GET `/api/profile`
  - Request parameters: none
  - Authentication: required
  - Response:  
  "username": "string",
  "name": "string"

- POST `/api/game/start`
  - Request: none
  - Authentication: required
  - Response:
{
  "gameId": number,
  "playerCards": [
    {
      "id": number,
      "name": "string",
      "imagepath": "string",
      "badluckindex": number
    },
    ...
  ]
}

- GET `/api/game/next-card`
  - Request: none
  - Authentication: required
  - Response:
  {
  "id": number,
  "name": "string",
  "imagePath": "string",
  "badluckindex": number
}

- POST `/api/game/guess`
  - Request: position: x
  - Authentication: required
  - Response:
{
  "result": "correct" | "wrong",      
  "card": {
    "id": number,
    "name": string,
    "imagepath": string,
    "badluckindex": number,
    "wrongGuesses": number
  },
  "playerCards": [ ... ],              
  "wrongGuesses": number,             
  "gameOver": boolean,                 
  "outcome": "win" | "loss" | null   
}


- GET `/api/demo/start`
  - Request: none
  - Response:
  {
  "playerCards": [ ...3 cards... ],
  "nextCard": {
    "id": number,
    "name": "string",
    "imagepath": "string",
    "badluckindex": number
  }
}

- GET `/api/profile/history`
  - Request: none
  - Authentication: required
  - Response:
  [
  {
    "gameId": number,
    "outcome":  "win" | "loss" | null   
    "startTime": "2025-06-11T08:00:00.000Z",
    "endTime": "2025-06-11T08:10:00.000Z",
    "cards": [
      {
        "name": "string",
        "won": 0 | 1,
        "round": number | null
      },
  
    ]
  },
  ...
]





## Database Tables

- Table `users` - Contains registered user information.
Columns:
id – primary key.
username – unique login name.
name – full name of the user.
passwordhash – securely hashed password.

- Table `cards` - Contains all possible cards used in the game.
Columns:
  - id – primary key.
  - name – name/description of the horrible situation.
  - imagepath – filename for the representative image.
  - badluckindex – a unique float between 1 and 100, - indicating the severity of the situation.

- Table `games` - Contains individual games played by users.
  - id – primary key.
  - userid – foreign key referring to the users table.
  - outcome – "win" or "loss" when the game ends.
  - starttime, endtime – timestamps for the game duration.

- Table `game-cards` - Links cards to games, storing whether a card was won and when.
Columns:
  - id – primary key.
  - gameid – foreign key linking to the game.
  - cardid – foreign key linking to the card.
  - round – the round in which the card was played (NULL for initial cards). won – 1 if the card was won, 0 if discarded.

## Main React Components

- App` (in `App.jsx`): Root component defining application routes and rendering the corresponding pages such as Home, Game, Login, and Profile.

- `Navbar` (in `Navbar.jsx`): Displays navigation links; shown across pages to navigate between the game, profile, and login/logout.

- `Game` (in `Game.jsx`): Handles the full game session for logged-in users — starts the game, manages state, and switches between game rounds and summary.

- `GameRound` (in `GameRound.jsx`): Handles each round in the game — shows the new card, manages placement buttons, timer countdown, and user guesses.

- `GameSummary` (in `GameSummary.jsx`): Shown when a game ends — displays collected cards, result (win/loss), and allows starting a new game.

- `DemoGame` (in `DemoGame.jsx`): Allows unregistered users to try a single round of the game — includes one guess and displays result and summary.

- `Login` (in `Login.jsx`): Presents a login form and submits credentials to the backend; updates app state upon success.

- `ProfilePage` (in `ProfilePage.jsx`): Displays a list of all completed games by the logged-in user, showing cards, outcome, and when each round occurred.



## Screenshot

![Screenshot](server/images/game1.png)
![Screenshot](server/images/game2.png)

![Screenshot](server/images/history.png)


## Users Credentials

- user1, password 
- user2, password 
