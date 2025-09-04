import express from "express";
import pool from "../db.js";

const router = express.Router();

router.post("/question/:id", async (req, res, next) => {
  try {
    const { vote } = req.body;
    if (![1, -1].includes(vote)) return res.status(400).json({ message: "Invalid vote" });

    await pool.query("INSERT INTO question_votes (question_id, vote) VALUES ($1, $2)", [req.params.id, vote]);
    res.json({ message: "Vote on the question recorded successfully" });
  } catch (err) { next(err); }
});

router.post("/answer/:id", async (req, res, next) => {
  try {
    const { vote } = req.body;
    if (![1, -1].includes(vote)) return res.status(400).json({ message: "Invalid vote" });

    await pool.query("INSERT INTO answer_votes (answer_id, vote) VALUES ($1, $2)", [req.params.id, vote]);
    res.json({ message: "Vote on the answer recorded successfully" });
  } catch (err) { next(err); }
});

export default router;
