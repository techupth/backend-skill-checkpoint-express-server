import express from "express";
import questionsRouter from "./routes/questions.js";
import answersRouter from "./routes/answers.js";
import connectionPool from "./db.mjs";

const app = express();
const port = 3002;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.get("/", (req, res) => {
  res.json({
    message: "Quora-like Q&A API",
    version: "1.0.0",
    endpoints: {
      questions: "/api/questions",
      answers: "/api/questions/:questionId/answers",
      search: "/api/questions/search",
      vote: "/api/questions/:questionId/vote"
    }
  });
});

app.get("/test", (req, res) => {
  return res.json("Server API is working 🚀");
});

app.get("/test-db", async (req, res) => {
  try {
    const result = await connectionPool.query("SELECT * FROM questions ORDER BY created_at DESC LIMIT $1 OFFSET $2", [10, 0]);
    res.json({ 
      message: "Database test successful", 
      data: result.rows 
    });
  } catch (error) {
    res.status(500).json({ 
      message: "Database test failed", 
      error: error.message 
    });
  }
});

app.use("/api/questions", questionsRouter);
app.use("/api", answersRouter);

app.use("*", (req, res) => {
  res.status(404).json({
    message: "Endpoint not found",
    details: `The requested endpoint ${req.method} ${req.originalUrl} does not exist.`,
    availableEndpoints: {
      questions: "/api/questions",
      answers: "/api/questions/:questionId/answers",
      search: "/api/questions/search"
    }
  });
});

app.use((error, req, res, next) => {
  console.error("Global Error Handler:", error);
  
  if (error.code === 'ECONNREFUSED') {
    return res.status(503).json({
      message: "Database connection failed",
      details: "Unable to connect to the database. Please check your database configuration."
    });
  }
  
  if (error.code && error.code.startsWith('23')) {
    return res.status(400).json({
      message: "Database constraint violation",
      details: "The request violates database constraints."
    });
  }
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: "Validation error",
      details: error.message
    });
  }
  
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      message: "Invalid JSON format",
      details: "The request body contains invalid JSON."
    });
  }
  
  res.status(500).json({
    message: "Internal server error",
    details: process.env.NODE_ENV === 'development' ? error.message : "Something went wrong on our end."
  });
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

app.listen(port, () => {
  console.log(`🚀 Server is running at http://localhost:${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/`);
  console.log(`🧪 Test endpoint: http://localhost:${port}/test`);
});
