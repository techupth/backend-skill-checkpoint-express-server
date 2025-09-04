import express from "express";
import pool from "../db.js";

const router = express.Router();

router.post("/:questionId", async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || content.length > 300) return res.status(400).json({ message: "Invalid content" });

    const result = await pool.query(
      "INSERT INTO answers (question_id, content) VALUES ($1, $2) RETURNING *",
      [req.params.questionId, content]
    );
    res.status(201).json({ message: "Answer created successfully", data: result.rows[0] });
  } catch (err) { next(err); }
});

router.get("/:questionId", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM answers WHERE question_id=$1", [req.params.questionId]);
    res.json({ data: result.rows });
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const result = await pool.query("DELETE FROM answers WHERE id=$1 RETURNING *", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Answer not found" });
    res.json({ message: "Answer deleted successfully" });
  } catch (err) { next(err); }
});

router.delete("/question/:questionId", async (req, res, next) => {
  try {
    const result = await pool.query("DELETE FROM answers WHERE question_id=$1 RETURNING *", [req.params.questionId]);
    if (result.rows.length === 0) return res.status(404).json({ message: "No answers found for this question" });
    res.json({ message: "All answers deleted successfully" });
  } catch (err) { next(err); }
});

export default router;


