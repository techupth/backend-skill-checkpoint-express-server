# Q&A Application API

A RESTful API for a Quora-like Question & Answer platform. Users can create questions under categories, post answers, and vote on both questions and answers.

## Features

- Create, read, update, and delete questions
- Each question has a title, description, and category (e.g. Software, Food, Travel, Science)
- Search questions by title or category
- Post and view answers to a question (max 300 characters per answer)
- Vote on questions and answers (upvote / downvote)
- Deleting a question automatically deletes its related answers and votes

## Tech Stack

- **Node.js** + **Express** — REST API framework
- **PostgreSQL** — relational database
- **pg** — PostgreSQL client for Node.js

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- PostgreSQL installed and running

### Installation

1. Clone the repository
   ```bash
   git clone <repo-url>
   cd <repo-folder>
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Set up the database

   Create a PostgreSQL database and run the following schema:
   ```sql
   CREATE TABLE questions (
     id SERIAL PRIMARY KEY,
     title VARCHAR(200) NOT NULL,
     description TEXT NOT NULL,
     category VARCHAR(100) NOT NULL
   );

   CREATE TABLE answers (
     id SERIAL PRIMARY KEY,
     question_id INTEGER NOT NULL REFERENCES questions(id),
     content VARCHAR(300) NOT NULL
   );

   CREATE TABLE question_votes (
     id SERIAL PRIMARY KEY,
     question_id INTEGER NOT NULL REFERENCES questions(id),
     vote SMALLINT NOT NULL CHECK (vote IN (1, -1))
   );

   CREATE TABLE answer_votes (
     id SERIAL PRIMARY KEY,
     answer_id INTEGER NOT NULL REFERENCES answers(id),
     vote SMALLINT NOT NULL CHECK (vote IN (1, -1))
   );
   ```

4. Configure your database connection in `utils/db.mjs` (connection string, host, user, password, etc.)

5. Start the server
   ```bash
   npm start
   ```

   The server will run at `http://localhost:4000`.

## API Endpoints

### Questions

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/questions` | Create a new question |
| GET    | `/questions` | Get all questions |
| GET    | `/questions/search?title=&category=` | Search questions by title and/or category |
| GET    | `/questions/:questionId` | Get a question by ID |
| PUT    | `/questions/:questionId` | Update a question's title, description, or category |
| DELETE | `/questions/:questionId` | Delete a question (and its answers/votes) |
| POST   | `/questions/:questionId/vote` | Vote on a question (`1` or `-1`) |

### Answers

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/questions/:questionId/answers` | Create an answer for a question (max 300 characters) |
| GET    | `/questions/:questionId/answers` | Get all answers for a question |
| DELETE | `/questions/:questionId/answers` | Delete all answers for a question |
| POST   | `/answers/:answerId/vote` | Vote on an answer (`1` or `-1`) |

## Example Requests

**Create a question**
```http
POST /questions
Content-Type: application/json

{
  "title": "What is the best way to learn Node.js?",
  "description": "I'm a beginner and want to know where to start.",
  "category": "Software"
}
```

**Create an answer**
```http
POST /questions/1/answers
Content-Type: application/json

{
  "content": "Start with the official Node.js docs, then build small projects."
}
```

**Vote on a question**
```http
POST /questions/1/vote
Content-Type: application/json

{
  "vote": 1
}
```

## Error Handling

- `400 Bad Request` — invalid input format (e.g. non-numeric ID, missing required fields, answer over 300 characters, invalid vote value)
- `404 Not Found` — question/answer ID does not exist, or the requested endpoint does not exist
- `500 Internal Server Error` — unexpected server-side error

## Project Structure

```
.
├── app.mjs                     # Express app setup and route mounting
├── routers/
│   ├── questionRouter.mjs      # Question and answer-related routes
│   └── answerRouter.mjs        # Answer voting route
├── middlewares/
│   ├── validateId.mjs          # Validates ID params are numeric
│   ├── validation.mjs          # Validates request bodies
│   └── errorHandler.mjs        # Global error handler
└── utils/
    └── db.mjs                  # PostgreSQL connection pool
```