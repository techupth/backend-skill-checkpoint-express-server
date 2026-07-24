import express from "express";
import connectionPool from "./utils/db.mjs";

const app = express();
const port = 4000;

app.use(express.json());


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
