import express from "express";
import connectionPool from "./utils/db.mjs";

const app = express();
const port = 4000;

app.use(express.json());

// 1. Create a question
app.post("/questions", async (req, res) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ message: "Invalid request data." });
    }
    await connectionPool.query(
      `INSERT INTO questions (title, description, category) VALUES ($1, $2, $3)`,
      [title, description, category]
    );
    return res.status(201).json({ message: "Question created successfully." });
  } catch {
    return res.status(500).json({ message: "Unable to create question." });
  }
});

// 2. Get all questions
app.get("/questions", async (req, res) => {
  try {
    const result = await connectionPool.query(`SELECT * FROM questions`);
    return res.status(200).json({ data: result.rows });
  } catch {
    return res.status(500).json({ message: "Unable to fetch questions." });
  }
});

// 3. Search questions
app.get("/questions/search", async (req, res) => {
  try {
    const { title, category } = req.query;

    if (!title || !category) {
      return res.status(400).json({ message: "Invalid search parameters." });
    }

    const result = await connectionPool.query(
      `SELECT * FROM questions WHERE title ILIKE $1 AND category ILIKE $2`,
      [`%${title}%`, `%${category}%`]
    );

    return res.status(200).json({ data: result.rows });
  } catch {
    return res.status(500).json({ message: "Unable to fetch a question." });
  }
});

// 4. Get a question by ID
app.get("/questions/:questionId", async (req, res) => {
  try {
    const id = req.params.questionId;
    const result = await connectionPool.query(
      `SELECT * FROM questions WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    // แก้ไขส่งเป็น Object ตัวเดียว
    return res.status(200).json({ data: result.rows[0] });
  } catch {
    return res.status(500).json({ message: "Unable to fetch questions." });
  }
});

// 5. Update a question
app.put("/questions/:questionId", async (req, res) => {
  try {
    const id = req.params.questionId;
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: "Invalid request data." });
    }

    const result = await connectionPool.query(
      `UPDATE questions SET title = $1, description = $2, category = $3 WHERE id = $4 RETURNING *`,
      [title, description, category, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    return res.status(200).json({ message: "Question updated successfully." });
  } catch {
    return res.status(500).json({ message: "Unable to update question." });
  }
});

// 6. Delete a question
app.delete("/questions/:questionId", async (req, res) => {
  try {
    const id = req.params.questionId;
    const result = await connectionPool.query(
      `DELETE FROM questions WHERE id = $1`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    return res
      .status(200)
      .json({ message: "Question post has been deleted successfully." });
  } catch {
    return res.status(500).json({ message: "Unable to delete question." });
  }
});

// 7. Create an answer
app.post("/questions/:questionId/answers", async (req, res) => {
  try {
    const id = req.params.questionId;
    const content = req.body.content;

    if (!content) {
      return res.status(400).json({ message: "Invalid request data." });
    }

    const checkQuestion = await connectionPool.query(
      `SELECT id FROM questions WHERE id = $1`,
      [id]
    );

    if (checkQuestion.rows.length === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    await connectionPool.query(
      `INSERT INTO answers (question_id, content) VALUES ($1, $2)`,
      [id, content]
    );

    return res.status(201).json({ message: "Answer created successfully." });
  } catch {
    return res.status(500).json({ message: "Unable to create answers." });
  }
});

// 8. Get answers for a question
app.get("/questions/:questionId/answers", async (req, res) => {
  try {
    const id = req.params.questionId;

    const checkQuestion = await connectionPool.query(
      `SELECT id FROM questions WHERE id = $1`,
      [id]
    );

    if (checkQuestion.rows.length === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    const result = await connectionPool.query(
      `SELECT * FROM answers WHERE question_id = $1`,
      [id]
    );

    return res.status(200).json({ data: result.rows });
  } catch {
    return res.status(500).json({ message: "Unable to fetch answers." });
  }
});

// 9. Delete answers for a question
app.delete("/questions/:questionId/answers", async (req, res) => {
  try {
    const id = req.params.questionId;

    const checkQuestion = await connectionPool.query(
      `SELECT id FROM questions WHERE id = $1`,
      [id]
    );

    if (checkQuestion.rows.length === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    await connectionPool.query(
      `DELETE FROM answers WHERE question_id = $1`,
      [id]
    );

    return res.status(200).json({
      message: "All answers for the question have been deleted successfully.",
    });
  } catch {
    return res.status(500).json({ message: "Unable to delete answers." });
  }
});

// 10. Vote on a question
app.post("/questions/:questionId/vote", async (req, res) => {
  try {
    const id = req.params.questionId;
    const { vote } = req.body;

    if (vote !== 1 && vote !== -1) {
      return res.status(400).json({ message: "Invalid vote value." });
    }

    const checkQuestion = await connectionPool.query(
      `SELECT id FROM questions WHERE id = $1`,
      [id]
    );

    if (checkQuestion.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    await connectionPool.query(
      `INSERT INTO question_votes (question_id, vote) VALUES ($1, $2)`,
      [id, vote]
    );

    return res.status(200).json({
      message: "Vote on the question has been recorded successfully.",
    });
  } catch {
    return res.status(500).json({ message: "Unable to vote question." });
  }
});

// 11. Vote on an answer
app.post("/answers/:answerId/vote", async (req, res) => {
  try {
    const id = req.params.answerId;
    const { vote } = req.body;

    if (vote !== 1 && vote !== -1) {
      return res.status(400).json({ message: "Invalid vote value." });
    }

    const checkAnswer = await connectionPool.query(
      `SELECT id FROM answers WHERE id = $1`,
      [id]
    );

    if (checkAnswer.rowCount === 0) {
      return res.status(404).json({ message: "Answer not found." });
    }

    await connectionPool.query(
      `INSERT INTO answer_votes (answer_id, vote) VALUES ($1, $2)`,
      [id, vote]
    );

    return res.status(200).json({
      message: "Vote on the answer has been recorded successfully.",
    });
  } catch {
    return res.status(500).json({ message: "Unable to vote answer." });
  }
});

app.listen(port, () => {
  console.log(`Server is running at port ${port}`);
});