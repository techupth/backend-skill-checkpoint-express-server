import express from "express";
import connectionPool from "../db.mjs";

const router = express.Router();

const handleAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const validateAnswerData = (req, res, next) => {
  const { content } = req.body;
  
  if (!content) {
    return res.status(400).json({ 
      message: "Invalid request data.",
      details: "Content is required."
    });
  }
  
  if (content.length > 300) {
    return res.status(400).json({ 
      message: "Invalid request data.",
      details: "Content must be between 1-300 characters."
    });
  }
  
  if (content.trim().length === 0) {
    return res.status(400).json({ 
      message: "Invalid request data.",
      details: "Content cannot be empty."
    });
  }
  
  next();
};

const validateVoteData = (req, res, next) => {
  const { vote } = req.body;
  
  if (vote !== 1 && vote !== -1) {
    return res.status(400).json({ 
      message: "Invalid vote value.",
      details: "Vote must be either 1 (upvote) or -1 (downvote)."
    });
  }
  
  next();
};

const checkQuestionExists = handleAsync(async (req, res, next) => {
  const { questionId } = req.params;
  
  if (!questionId || isNaN(questionId)) {
    return res.status(400).json({ 
      message: "Invalid question ID.",
      details: "Question ID must be a valid number."
    });
  }
  
  const questionCheck = await connectionPool.query(
    "SELECT id FROM questions WHERE id = $1",
    [questionId]
  );

  if (questionCheck.rows.length === 0) {
    return res.status(404).json({ 
      message: "Question not found.",
      details: `Question with ID ${questionId} does not exist.`
    });
  }
  
  next();
});

router.post("/questions/:questionId/answers", checkQuestionExists, validateAnswerData, handleAsync(async (req, res) => {
  const { questionId } = req.params;
  const { content } = req.body;

  const result = await connectionPool.query(
    "INSERT INTO answers (question_id, content) VALUES ($1, $2) RETURNING *",
    [questionId, content]
  );

  res.status(201).json({ 
    message: "Answer created successfully.",
    data: result.rows[0]
  });
}));

router.get("/questions/:questionId/answers", checkQuestionExists, handleAsync(async (req, res) => {
  const { questionId } = req.params;
  const { page = 1, limit = 10, sort = 'created_at', order = 'DESC' } = req.query;
  
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  
  if (pageNum < 1 || limitNum < 1 || limitNum > 100) {
    return res.status(400).json({ 
      message: "Invalid pagination parameters.",
      details: "Page must be >= 1, limit must be between 1-100."
    });
  }
  
  const offset = (pageNum - 1) * limitNum;

  const result = await connectionPool.query(
    `SELECT * FROM answers WHERE question_id = $1 ORDER BY ${sort} ${order.toUpperCase()} LIMIT $2 OFFSET $3`,
    [questionId, limitNum, offset]
  );
  
  const countResult = await connectionPool.query(
    "SELECT COUNT(*) FROM answers WHERE question_id = $1",
    [questionId]
  );
  const total = parseInt(countResult.rows[0].count);

  res.status(200).json({
    data: result.rows,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum)
    }
  });
}));

router.delete("/questions/:questionId/answers", checkQuestionExists, handleAsync(async (req, res) => {
  const { questionId } = req.params;

  const result = await connectionPool.query(
    "DELETE FROM answers WHERE question_id = $1 RETURNING *",
    [questionId]
  );

  res.status(200).json({ 
    message: "All answers for the question have been deleted successfully.",
    deletedCount: result.rows.length
  });
}));

router.post("/answers/:answerId/vote", validateVoteData, handleAsync(async (req, res) => {
  const { answerId } = req.params;
  const { vote } = req.body;
  
  if (!answerId || isNaN(answerId)) {
    return res.status(400).json({ 
      message: "Invalid answer ID.",
      details: "Answer ID must be a valid number."
    });
  }

  const result = await connectionPool.query(
    "UPDATE answers SET votes = votes + $1 WHERE id = $2 RETURNING *",
    [vote, answerId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ 
      message: "Answer not found.",
      details: `Answer with ID ${answerId} does not exist.`
    });
  }

  res.status(200).json({ 
    message: "Vote on the answer has been recorded successfully.",
    data: result.rows[0]
  });
}));

export default router;
