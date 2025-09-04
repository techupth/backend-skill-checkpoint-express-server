# 🚀 Quora-like Q&A API

A Question & Answer platform API built with Express.js and PostgreSQL.

## ✨ Features

- **Question Management**: Create, read, update, delete questions
- **Answer Management**: Create, read, delete answers for questions
- **Search System**: Search questions by title or category
- **Voting System**: Upvote/downvote questions and answers
- **Category System**: Organize questions by categories
- **RESTful API Design**: Clean and intuitive API endpoints
- **Input Validation**: Comprehensive data validation
- **Error Handling**: Detailed error messages and status codes
- **Pagination**: Efficient data pagination for large datasets

## 📦 Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up the database**
   - Create a PostgreSQL database named `blackend`
   - Run the SQL script in `init.sql` to create tables

3. **Start the server**
   ```bash
   npm start
   ```

The server will start on `http://localhost:3001`

## 📚 API Endpoints

### Questions
- `POST /api/questions` - Create question
- `GET /api/questions` - Get all questions
- `GET /api/questions/:id` - Get question by ID
- `PUT /api/questions/:id` - Update question
- `DELETE /api/questions/:id` - Delete question
- `GET /api/questions/search` - Search questions
- `POST /api/questions/:id/vote` - Vote on question

### Answers
- `POST /api/questions/:id/answers` - Create answer
- `GET /api/questions/:id/answers` - Get answers for question
- `DELETE /api/questions/:id/answers` - Delete all answers for question
- `POST /api/answers/:id/vote` - Vote on answer

## 💡 Usage Examples

### Create a Question
```bash
curl -X POST http://localhost:3001/api/questions \
  -H "Content-Type: application/json" \
  -d '{
    "title": "What is the best programming language?",
    "description": "I want to learn programming but not sure which language to start with.",
    "category": "Software"
  }'
```

### Create an Answer
```bash
curl -X POST http://localhost:3001/api/questions/1/answers \
  -H "Content-Type: application/json" \
  -d '{
    "content": "I recommend starting with Python as it has simple syntax and is beginner-friendly."
  }'
```

### Search Questions
```bash
curl "http://localhost:3001/api/questions/search?title=programming&category=Software"
```

## 📁 Project Structure

```
├── app.mjs                 # Main application file
├── db.mjs                  # Database connection
├── init.sql               # Database schema
├── package.json           # Project dependencies
├── routes/
│   ├── questions.js       # Question routes
│   └── answers.js         # Answer routes
└── README.md              # This file
```

## 🔧 Error Handling

The API includes comprehensive error handling for:
- Database connection errors
- Validation errors
- Not found errors
- Server errors

All errors return appropriate HTTP status codes and descriptive messages.

---

**Built with ❤️ using Express.js and PostgreSQL**