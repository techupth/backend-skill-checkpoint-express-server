import express from "express";
import connectionPool from "../db.mjs";

const router = express.Router();

const handleAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const validateQuestionData = (req, res, next) => {
  const { title, description, category } = req.body;
  
  if (!title || !description || !category) {
    return res.status(400).json({ 
      message: "Invalid request data.",
      details: "Title, description, and category are required."
    });
  }
  
  if (title.length > 255) {
    return res.status(400).json({ 
      message: "Invalid request data.",
      details: "Title must be less than 255 characters."
    });
  }
  
  if (description.length > 1000) {
    return res.status(400).json({ 
      message: "Invalid request data.",
      details: "Description must be less than 1000 characters."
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

router.post("/", validateQuestionData, handleAsync(async (req, res) => {
  const { title, description, category } = req.body;
  
  
  const result = await connectionPool.query(
    "INSERT INTO questions (title, description, category) VALUES ($1, $2, $3) RETURNING *",
    [title, description, category]
  );

  res.status(201).json({ 
    message: "Question created successfully.",
    data: result.rows[0]
  });
}));

router.get("/", handleAsync(async (req, res) => {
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
    `SELECT * FROM questions ORDER BY ${sort} ${order.toUpperCase()} LIMIT $1 OFFSET $2`,
    [limitNum, offset]
  );
  
  const countResult = await connectionPool.query("SELECT COUNT(*) FROM questions");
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

router.get("/:questionId", handleAsync(async (req, res) => {
  const { questionId } = req.params;
  
  if (!questionId || isNaN(questionId)) {
    return res.status(400).json({ 
      message: "Invalid question ID.",
      details: "Question ID must be a valid number."
    });
  }
  
  const result = await connectionPool.query(
    "SELECT * FROM questions WHERE id = $1",
    [questionId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ 
      message: "Question not found.",
      details: `Question with ID ${questionId} does not exist.`
    });
  }

  res.status(200).json({ data: result.rows[0] });
}));

router.put("/:questionId", validateQuestionData, handleAsync(async (req, res) => {
  const { questionId } = req.params;
  const { title, description, category } = req.body;
  
  if (!questionId || isNaN(questionId)) {
    return res.status(400).json({ 
      message: "Invalid question ID.",
      details: "Question ID must be a valid number."
    });
  }

  const result = await connectionPool.query(
    "UPDATE questions SET title = $1, description = $2, category = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *",
    [title, description, category, questionId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ 
      message: "Question not found.",
      details: `Question with ID ${questionId} does not exist.`
    });
  }

  res.status(200).json({ 
    message: "Question updated successfully.",
    data: result.rows[0]
  });
}));


router.delete("/:questionId", handleAsync(async (req, res) => {
  const { questionId } = req.params;
  
  if (!questionId || isNaN(questionId)) {
    return res.status(400).json({ 
      message: "Invalid question ID.",
      details: "Question ID must be a valid number."
    });
  }
  
  const result = await connectionPool.query(
    "DELETE FROM questions WHERE id = $1 RETURNING *",
    [questionId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ 
      message: "Question not found.",
      details: `Question with ID ${questionId} does not exist.`
    });
  }

  res.status(200).json({ 
    message: "Question post has been deleted successfully.",
    data: result.rows[0]
  });
}));

router.get("/search", handleAsync(async (req, res) => {
  const { title, category, page = 1, limit = 10 } = req.query;
  
  if (!title && !category) {
    return res.status(400).json({ 
      message: "Invalid search parameters.",
      details: "At least one search parameter (title or category) is required."
    });
  }

  let query = "SELECT * FROM questions WHERE ";
  let params = [];
  let paramCount = 1;

  if (title && category) {
    query += `title ILIKE $${paramCount} AND category ILIKE $${paramCount + 1}`;
    params.push(`%${title}%`, `%${category}%`);
    paramCount += 2;
  } else if (title) {
    query += `title ILIKE $${paramCount}`;
    params.push(`%${title}%`);
    paramCount += 1;
  } else if (category) {
    query += `category ILIKE $${paramCount}`;
    params.push(`%${category}%`);
    paramCount += 1;
  }

  query += " ORDER BY created_at DESC";
  
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const offset = (pageNum - 1) * limitNum;
  
  query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
  params.push(limitNum, offset);

  const result = await connectionPool.query(query, params);
  
  let countQuery = "SELECT COUNT(*) FROM questions WHERE ";
  let countParams = [];
  let countParamCount = 1;
  
  if (title && category) {
    countQuery += `title ILIKE $${countParamCount} AND category ILIKE $${countParamCount + 1}`;
    countParams.push(`%${title}%`, `%${category}%`);
  } else if (title) {
    countQuery += `title ILIKE $${countParamCount}`;
    countParams.push(`%${title}%`);
  } else if (category) {
    countQuery += `category ILIKE $${countParamCount}`;
    countParams.push(`%${category}%`);
  }
  
  const countResult = await connectionPool.query(countQuery, countParams);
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

router.post("/:questionId/vote", validateVoteData, handleAsync(async (req, res) => {
  const { questionId } = req.params;
  const { vote } = req.body;
  
  if (!questionId || isNaN(questionId)) {
    return res.status(400).json({ 
      message: "Invalid question ID.",
      details: "Question ID must be a valid number."
    });
  }

  const result = await connectionPool.query(
    "UPDATE questions SET votes = votes + $1 WHERE id = $2 RETURNING *",
    [vote, questionId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ 
      message: "Question not found.",
      details: `Question with ID ${questionId} does not exist.`
    });
  }

  res.status(200).json({ 
    message: "Vote on the question been recorded successfully.",
    data: result.rows[0]
  });
}));

export default router;
