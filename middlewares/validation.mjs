// ตรวจสอบข้อมูลคำถาม
export const validateQuestionBody = (req, res, next) => {
    const { title, description, category } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ message: "Invalid request data." });
    }
    next();
  };
  
  // ตรวจสอบค่า Vote (ต้องเป็น 1 หรือ -1 เท่านั้น)
  export const validateVoteBody = (req, res, next) => {
    const { vote } = req.body;
    if (vote !== 1 && vote !== -1) {
      return res.status(400).json({ message: "Invalid vote value." });
    }
    next();
  };
  
  // ตรวจสอบเนื้อหาคำตอบ
  export const validateAnswerBody = (req, res, next) => {
    const { content } = req.body;
    if (!content || typeof content !== "string" || content.length > 300) {
      return res.status(400).json({ message: "Invalid request data." });
    }
    next();
  };