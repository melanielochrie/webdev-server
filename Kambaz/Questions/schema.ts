import mongoose from "mongoose";

const schema = new mongoose.Schema(
    {
        _id: String,
        quiz: String,

        title: {
            type: String,
            default: "Question",
        },

        questionType: {
            type: String,
            default: "Multiple Choice",
        },

        points: {
            type: Number,
            default: 1,
        },

        question: {
            type: String,
            default: "",
        },

        choices: {
            type: [String],
            default: ["", ""],
        },

        correctAnswer: {
            type: Number,
            default: 0,
        },

        correctBoolean: {
            type: Boolean,
            default: true,
        },

        correctAnswers: {
            type: [String],
            default: [""],
        },
    },
    { collection: "questions" }
);

export default schema;