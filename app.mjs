import express from "express";
import questionRouter from "./routers/questionRouter.mjs";
import answerRouter from "./routers/answerRouter.mjs";

const app = express();
const port = 4000;

app.use(express.json());

// Routes setup
app.use("/questions", questionRouter);
app.use("/answers", answerRouter);

// Global 404 Handler (สำหรับ URL ที่ไม่มีอยู่จริง)
app.use((req, res) => {
  return res.status(404).json({ message: "API endpoint not found." });
});

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});