import { Router } from "express";
import connectionPool from "../utils/db.mjs";
import { validateQuestionId } from "../middlewares/validateId.mjs";
import {
  validateQuestionBody,
  validateVoteBody,
  validateAnswerBody,
} from "../middlewares/validation.mjs";

const questionRouter = Router();

// 1. Create a question
questionRouter.post("/", validateQuestionBody, async (req, res) => {
  try {
    const { title, description, category } = req.body;

    await connectionPool.query(
      `INSERT INTO questions (title, description, category) VALUES ($1, $2, $3)`,
      [title, description, category]
    );

    return res.status(201).json({ message: "Question created successfully." });
  } catch (error) {
    console.error("Error creating question:", error);
    return res.status(500).json({ message: "Unable to create question." });
  }
});

// 2. Get all questions
questionRouter.get("/", async (req, res) => {
  try {
    const result = await connectionPool.query(`SELECT * FROM questions`);
    return res.status(200).json({ data: result.rows });
  } catch (error) {
    console.error("Error fetching questions:", error);
    return res.status(500).json({ message: "Unable to fetch questions." });
  }
});

// 3. Search questions
questionRouter.get("/search", async (req, res) => {
  try {
    const { title, category } = req.query;

    if (!title && !category) {
      return res.status(400).json({ message: "Invalid search parameters." });
    }

    const titleParam = title ? `%${title}%` : "%";
    const categoryParam = category ? `%${category}%` : "%";

    const result = await connectionPool.query(
      `SELECT * FROM questions WHERE title ILIKE $1 AND category ILIKE $2`,
      [titleParam, categoryParam]
    );

    return res.status(200).json({ data: result.rows });
  } catch (error) {
    console.error("Error searching questions:", error);
    return res.status(500).json({ message: "Unable to fetch a question." });
  }
});

// 4. Get a question by ID
questionRouter.get("/:questionId", validateQuestionId, async (req, res) => {
  try {
    const { questionId } = req.params;
    const result = await connectionPool.query(
      `SELECT * FROM questions WHERE id = $1`,
      [questionId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    return res.status(200).json({ data: result.rows[0] });
  } catch (error) {
    console.error("Error fetching question by ID:", error);
    return res.status(500).json({ message: "Unable to fetch questions." });
  }
});

// 5. Update a question
questionRouter.put(
  "/:questionId",
  [validateQuestionId, validateQuestionBody],
  async (req, res) => {
    try {
      const { questionId } = req.params;
      const { title, description, category } = req.body;

      const result = await connectionPool.query(
        `UPDATE questions SET title = $1, description = $2, category = $3 WHERE id = $4 RETURNING *`,
        [title, description, category, questionId]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ message: "Question not found." });
      }

      return res.status(200).json({ message: "Question updated successfully." });
    } catch (error) {
      console.error("Error updating question:", error);
      return res.status(500).json({ message: "Unable to update question." });
    }
  }
);

// 6. Delete a question
questionRouter.delete("/:questionId", validateQuestionId, async (req, res) => {
  try {
    const { questionId } = req.params;

    const checkQuestion = await connectionPool.query(
      `SELECT id FROM questions WHERE id = $1`,
      [questionId]
    );

    if (checkQuestion.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    // ลบ answer_votes ที่ผูกกับ answers ของคำถามนี้ก่อน
    await connectionPool.query(
      `DELETE FROM answer_votes WHERE answer_id IN (SELECT id FROM answers WHERE question_id = $1)`,
      [questionId]
    );
    await connectionPool.query(
      `DELETE FROM question_votes WHERE question_id = $1`,
      [questionId]
    );
    await connectionPool.query(
      `DELETE FROM answers WHERE question_id = $1`,
      [questionId]
    );
    await connectionPool.query(
      `DELETE FROM questions WHERE id = $1`,
      [questionId]
    );

    return res
      .status(200)
      .json({ message: "Question post has been deleted successfully." });
  } catch (error) {
    console.error("Error deleting question:", error);
    return res.status(500).json({ message: "Unable to delete question." });
  }
});

// 7. Create an answer
questionRouter.post(
  "/:questionId/answers",
  [validateQuestionId, validateAnswerBody],
  async (req, res) => {
    try {
      const { questionId } = req.params;
      const { content } = req.body;

      const checkQuestion = await connectionPool.query(
        `SELECT id FROM questions WHERE id = $1`,
        [questionId]
      );

      if (checkQuestion.rowCount === 0) {
        return res.status(404).json({ message: "Question not found." });
      }

      await connectionPool.query(
        `INSERT INTO answers (question_id, content) VALUES ($1, $2)`,
        [questionId, content]
      );

      return res.status(201).json({ message: "Answer created successfully." });
    } catch (error) {
      console.error("Error creating answer:", error);
      return res.status(500).json({ message: "Unable to create answers." });
    }
  }
);

// 8. Get answers for a question
questionRouter.get("/:questionId/answers", validateQuestionId, async (req, res) => {
  try {
    const { questionId } = req.params;

    const checkQuestion = await connectionPool.query(
      `SELECT id FROM questions WHERE id = $1`,
      [questionId]
    );

    if (checkQuestion.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    const result = await connectionPool.query(
      `SELECT * FROM answers WHERE question_id = $1`,
      [questionId]
    );

    return res.status(200).json({ data: result.rows });
  } catch (error) {
    console.error("Error fetching answers:", error);
    return res.status(500).json({ message: "Unable to fetch answers." });
  }
});

// 9. Delete answers for a question
questionRouter.delete("/:questionId/answers", validateQuestionId, async (req, res) => {
  try {
    const { questionId } = req.params;

    const checkQuestion = await connectionPool.query(
      `SELECT id FROM questions WHERE id = $1`,
      [questionId]
    );

    if (checkQuestion.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }

    // ลบ answer_votes ที่ผูกกับ answers ของคำถามนี้ก่อน
    await connectionPool.query(
      `DELETE FROM answer_votes WHERE answer_id IN (SELECT id FROM answers WHERE question_id = $1)`,
      [questionId]
    );
    await connectionPool.query(
      `DELETE FROM answers WHERE question_id = $1`,
      [questionId]
    );

    return res.status(200).json({
      message: "All answers for the question have been deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting answers:", error);
    return res.status(500).json({ message: "Unable to delete answers." });
  }
});

// 10. Vote on a question
questionRouter.post(
  "/:questionId/vote",
  [validateQuestionId, validateVoteBody],
  async (req, res) => {
    try {
      const { questionId } = req.params;
      const { vote } = req.body;

      const checkQuestion = await connectionPool.query(
        `SELECT id FROM questions WHERE id = $1`,
        [questionId]
      );

      if (checkQuestion.rowCount === 0) {
        return res.status(404).json({ message: "Question not found." });
      }

      await connectionPool.query(
        `INSERT INTO question_votes (question_id, vote) VALUES ($1, $2)`,
        [questionId, vote]
      );

      return res.status(200).json({
        message: "Vote on the question has been recorded successfully.",
      });
    } catch (error) {
      console.error("Error voting on question:", error);
      return res.status(500).json({ message: "Unable to vote question." });
    }
  }
);

export default questionRouter;