
const express = require("express");
const mongoose = require("mongoose");
const Quiz = require("../models/Quiz");

const router = express.Router();

// Get all available quizzes
router.get("/", async (req, res) => {
    try {
        const quizzes = await Quiz.find().select("-questions.correctAnswer");

        res.json(quizzes);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch quizzes",
            error: error.message
        });
    }
});

// Get a single quiz without correct answers
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid quiz ID"
            });
        }

        const quiz = await Quiz.findById(req.params.id)
            .select("-questions.correctAnswer");

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        res.json(quiz);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch quiz",
            error: error.message
        });
    }
});

// Add sample quiz to database
router.post("/seed", async (req, res) => {
    try {
        const existingQuiz = await Quiz.findOne({
            title: "Web Development Quiz"
        });

        if (existingQuiz) {
            return res.json({
                message: "Sample quiz already exists",
                quiz: existingQuiz
            });
        }

        const quiz = await Quiz.create({
            title: "Web Development Quiz",
            description: "Test your knowledge of web development.",
            questions: [
                {
                    question: "What does HTML stand for?",
                    options: [
                        "Hyper Text Markup Language",
                        "High Text Machine Language",
                        "Hyperlinks and Text Markup Language"
                    ],
                    correctAnswer: "Hyper Text Markup Language"
                },
                {
                    question: "Which language is used for styling web pages?",
                    options: [
                        "HTML",
                        "CSS",
                        "Python"
                    ],
                    correctAnswer: "CSS"
                },
                {
                    question: "Which one is a JavaScript runtime?",
                    options: [
                        "Node.js",
                        "HTML",
                        "CSS"
                    ],
                    correctAnswer: "Node.js"
                }
            ]
        });

        res.status(201).json({
            message: "Sample quiz created successfully",
            quiz
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to create sample quiz",
            error: error.message
        });
    }
});

// Submit quiz and calculate score
router.post("/submit/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid quiz ID"
            });
        }

        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        const { answers } = req.body;

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                message: "Answers must be provided as an array"
            });
        }

        let score = 0;

        const results = quiz.questions.map((question, index) => {
            const submittedAnswer = answers.find(
                answer => answer.questionId === question._id.toString()
            );

            const isCorrect = submittedAnswer
                ? submittedAnswer.answer === question.correctAnswer
                : false;

            if (isCorrect) {
                score++;
            }

            return {
                question: question.question,
                selectedAnswer: submittedAnswer
                    ? submittedAnswer.answer
                    : null,
                correctAnswer: question.correctAnswer,
                isCorrect
            };
        });

        const totalQuestions = quiz.questions.length;

        res.json({
            message: "Quiz submitted successfully",
            score,
            totalQuestions,
            percentage: totalQuestions > 0
                ? Math.round((score / totalQuestions) * 100)
                : 0,
            results
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to submit quiz",
            error: error.message
        });
    }
});

module.exports = router;
