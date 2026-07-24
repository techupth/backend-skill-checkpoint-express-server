import express from "express";
import connectionPool from "./utils/db.mjs";

const app = express();
const port = 4000;

app.use(express.json());


app.post("/questions", async(req,res)=> {
  try {
    const {title, description, category} = req.body
    if(!title || !description || !category) {
      return res.status(400).json({"message": "Invalid request data."})
    }
    const result = await connectionPool.query(`insert into questions(title,description,category) values ($1,$2,$3)`,[title,description,category])
    return res.status(201).json({ "message": "Question created successfully."})
  } catch {
    return res.status(500).json({"message": "Unable to create question."})
  }
})


/* app.get("/questions", async(req,res)=>{
  try {
    const result = await connectionPool.query(`select * from questions`)
    return res.status(200).json({data: result.rows})
  } catch {
    return res.status(500).json({"message": "Unable to fetch questions."})
  }
}) */

app.get("/questions/:questionId", async(req,res)=> {
  try{
    const id = req.params.questionId
    const result = await connectionPool.query(`select * from questions where id = $1`,[id])
    if(result.rows.length===0) {
      return res.status(404).json({"message": "Question not found."})
    }
    return res.status(200).json({data: result.rows})
  } catch {
    return res.status(500).json({"message": "Unable to fetch questions."})
  }
})


app.put("/questions/:questionId", async(req,res)=> {
  try {
    const id = req.params.questionId
    const {title, description, category} = req.body
    if(!title || !description || !category) {
      return res.status(400).json({"message": "Invalid request data."})
    }
    const result = await connectionPool.query(`update questions set title = $1, description = $2, category = $3 where id = $4 returning *`,[title,description,category,id])

    if(result.rowCount === 0) {
      return res.status(404).json({"message": "Question not found."})
    }
    return res.status(200).json({  "message": "Question updated successfully."})
  } catch {
    return res.status(500).json({"message": "Unable to update question."})
  }
})

app.delete("/questions/:questionId", async(req,res)=> {
  try {
    const id = req.params.questionId
    const result = await connectionPool.query(`delete from questions where id = $1`,[id])
    if(result.rowCount===0) {
      return res.status(404).json({"message": "Question not found."})
    }
    return res.status(200).json({  "message": "Question post has been deleted successfully."})

  } catch {
    return res.status(500).json({"message": "Unable to delete question."})
  }
})

/* app.get("/questions", async(req,res)=>{
  try {
    console.log("query:", req.query)   // <-- เพิ่มบรรทัดนี้ดูก่อน
    const {title, category} = req.query
    if(!title || !category){
      return res.status(400).json({"message": "Invalid search parameters."})
    }
    const result = await connectionPool.query(`select * from questions where title ilike $1 and category ilike $2`,[`%${title}%`, `%${category}%`])

    return res.status(200).json({data: result.rows})
  } catch {
    return res.status(500).json({"message": "Unable to fetch questions."})
  }
}) */

  app.get("/questions", async(req,res)=>{
    try {
      const {title, category} = req.query
  
      if(!title && !category){
        const result = await connectionPool.query(`select * from questions`)
        return res.status(200).json({data: result.rows})
      }
  
      if(!title || !category){
        return res.status(400).json({"message": "Invalid search parameters."})
      }
  
      const result = await connectionPool.query(
        `select * from questions where title ilike $1 and category ilike $2`,
        [`%${title}%`, `%${category}%`]
      )
      return res.status(200).json({data: result.rows})
  
    } catch {
      return res.status(500).json({"message": "Unable to fetch questions."})
    }
  })

app.post("/questions/:questionId/answers", async(req,res)=> {
  try{
    const id = req.params.questionId
    const content = req.body.content
    if(!content) {
      return res.status(400).json({"message": "Invalid request data."})
    }
    const result = await connectionPool.query(`insert into answers(question_id, content) values($1,$2) RETURNING *`,[id, content])
    if(result.rows.length===0) {
      return res.status(404).json({"message": "Question not found."})
    }
    return res.status(201).json({"message": "Answer created successfully."})
  } catch {
    return res.status(500).json({"message": "Unable to create answers."})
  }
})

app.get("/questions/:questionId/answers", async(req,res)=>{
  try {
    const id = req.params.questionId
    const result = await connectionPool.query(`select * from answers where question_id = $1`,[id])
    if(result.rows.length===0) {
      return res.status(404).json({"message": "Question not found."})
    }
    return res.status(200).json({data: result.rows})
  } catch {
    return res.status(500).json({"message": "Unable to fetch answers."})
  }
})

app.delete("/questions/:questionId/answers", async(req,res)=> {
  try {
    const id = req.params.questionId
    const question = await connectionPool.query(`select * from questions where id = $1`,[id])
    if(question.rows.length===0) {
      return res.status(404).json({"message": "Question not found."})
    }
    const result = await connectionPool.query(`delete from answers where question_id = $1`,[id])

    return res.status(200).json({"message": "All answers for the question have been deleted successfully."})
  } catch {
    return res.status(500).json({"message": "Unable to delete answers."})
  }
})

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

    return res.status(200).json({ message: "Vote recorded successfully." });

  } catch (error) {
    return res.status(500).json({ message: "Unable to vote question." });
  }
});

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

    return res.status(200).json({ message: "Vote recorded successfully." });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Unable to vote answer." });
  }
});


app.get("/test", (req, res) => {
  return res.json("Server API is working 🚀");
});

app.get("/answers",async(req,res)=>{
  const result = await connectionPool.query(`select * from answers`)
  return res.json({message: result.rows})
})

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
