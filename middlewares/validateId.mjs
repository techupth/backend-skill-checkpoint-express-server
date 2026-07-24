export const validateQuestionId = (req, res, next) => {
    const { questionId } = req.params;
    if (isNaN(questionId)) {
      return res.status(400).json({ message: "Invalid question ID format." });
    }
    next();
  };
  
  export const validateAnswerId = (req, res, next) => {
    const { answerId } = req.params;
    if (isNaN(answerId)) {
      return res.status(400).json({ message: "Invalid answer ID format." });
    }
    next();
  };