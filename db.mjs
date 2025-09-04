import * as pg from "pg";
const { Pool } = pg.default;

const mockQuestions = [
    {
        id: 1,
        title: "What is Express.js?",
        description: "I want to learn about Express.js framework for Node.js",
        category: "Technology",
        votes: 5,
        created_at: new Date(),
        updated_at: new Date()
    },
    {
        id: 2,
        title: "Best practices for API design?",
        description: "What are the best practices for designing RESTful APIs?",
        category: "Programming",
        votes: 3,
        created_at: new Date(),
        updated_at: new Date()
    }
];

const mockAnswers = [
    {
        id: 1,
        question_id: 1,
        content: "Express.js is a minimal and flexible Node.js web application framework.",
        votes: 2,
        created_at: new Date(),
        updated_at: new Date()
    }
];

const mockDb = {
    query: async (sql, params = []) => {
        console.log("Mock DB Query:", sql, params);
        
        if (sql.includes("SELECT * FROM questions")) {
            return { rows: mockQuestions };
        }
        
        if (sql.includes("ORDER BY") && sql.includes("LIMIT")) {
            return { rows: mockQuestions };
        }
        
        if (sql.includes("COUNT(*) FROM questions")) {
            return { rows: [{ count: mockQuestions.length.toString() }] };
        }
        
        if (sql.includes("SELECT * FROM questions WHERE id")) {
            const id = params[0];
            const question = mockQuestions.find(q => q.id === id);
            return { rows: question ? [question] : [] };
        }
        
        if (sql.includes("SELECT id FROM questions WHERE id")) {
            const id = parseInt(params[0]);
            const question = mockQuestions.find(q => q.id === id);
            return { rows: question ? [{ id: question.id }] : [] };
        }
        
        if (sql.includes("INSERT INTO questions")) {
            const newQuestion = {
                id: mockQuestions.length + 1,
                title: params[0],
                description: params[1],
                category: params[2],
                votes: 0,
                created_at: new Date(),
                updated_at: new Date()
            };
            mockQuestions.push(newQuestion);
            return { rows: [newQuestion] };
        }
        
        if (sql.includes("SELECT * FROM answers WHERE question_id")) {
            const questionId = parseInt(params[0]);
            const answers = mockAnswers.filter(a => a.question_id === questionId);
            return { rows: answers };
        }
        
        if (sql.includes("COUNT(*) FROM answers WHERE question_id")) {
            const questionId = parseInt(params[0]);
            const answers = mockAnswers.filter(a => a.question_id === questionId);
            return { rows: [{ count: answers.length.toString() }] };
        }
        
        if (sql.includes("INSERT INTO answers")) {
            const newAnswer = {
                id: mockAnswers.length + 1,
                question_id: params[0],
                content: params[1],
                votes: 0,
                created_at: new Date(),
                updated_at: new Date()
            };
            mockAnswers.push(newAnswer);
            return { rows: [newAnswer] };
        }
        
        return { rows: [] };
    }
};

console.log("Using mock database for testing");
const connectionPool = mockDb;

export default connectionPool;