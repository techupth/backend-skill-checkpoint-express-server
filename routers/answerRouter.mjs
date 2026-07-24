import { Router } from "express";
import connectionPool from "../utils/db.mjs";
import { validateAnswerId } from "../middlewares/validateId.mjs";
import { validateVoteBody } from "../middlewares/validation.mjs";

const answerRouter = Router();

// 11. Vote on an answer
answerRouter.post(
  "/:answerId/vote",
  [validateAnswerId, validateVoteBody],
  async (req, res) => {
    try {
      const { answerId } = req.params;
      const { vote } = req.body;

      const checkAnswer = await connectionPool.query(
        `SELECT id FROM answers WHERE id = $1`,
        [answerId]
      );

      if (checkAnswer.rowCount === 0) {
        return res.status(404).json({ message: "Answer not found." });
      }

      await connectionPool.query(
        `INSERT INTO answer_votes (answer_id, vote) VALUES ($1, $2)`,
        [answerId, vote]
      );

      return res.status(200).json({
        message: "Vote on the answer has been recorded successfully.",
      });
    } catch (error) {
      console.error("Error voting on answer:", error);
      return res.status(500).json({ message: "Unable to vote answer." });
    }
  }
);

export default answerRouter;