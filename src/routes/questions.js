import express from "express";
import pool from "../db.js";

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !category) return res.status(400).json({ message: "Invalid request data" });

    const result = await pool.query(
      "INSERT INTO questions (title, description, category) VALUES ($1, $2, $3) RETURNING *",
      [title, description, category]
    );
    res.status(201).json({ message: "Question created successfully", data: result.rows[0] });
  } catch (err) { next(err); }
});

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM questions");
    res.json({ data: result.rows });
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM questions WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Question not found" });
    res.json({ data: result.rows[0] });
  } catch (err) { next(err); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const { title, description } = req.body;
    const result = await pool.query(
      "UPDATE questions SET title=$1, description=$2 WHERE id=$3 RETURNING *",
      [title, description, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: "Question not found" });
    res.json({ message: "Question updated successfully", data: result.rows[0] });
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const result = await pool.query("DELETE FROM questions WHERE id=$1 RETURNING *", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Question not found" });
    res.json({ message: "Question deleted successfully" });
  } catch (err) { next(err); }
});

router.get("/search/:keyword", async (req, res, next) => {
  try {
    const keyword = `%${req.params.keyword}%`;
    const result = await pool.query(
      "SELECT * FROM questions WHERE title ILIKE $1 OR category ILIKE $1",
      [keyword]
    );
    res.json({ data: result.rows });
  } catch (err) { next(err); }
});

export default router;

