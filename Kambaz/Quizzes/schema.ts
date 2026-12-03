import mongoose from "mongoose";

const schema = new mongoose.Schema(
    {
        _id: String,
        course: String,
        title: {
            type: String,
            default: "New Quiz",
        },
        description: {
            type: String,
            default: "",
        },
        quizType: {
            type: String,
            default: "Graded Quiz",
        },
        assignmentGroup: {
            type: String,
            default: "Quizzes",
        },
        shuffleAnswers: {
            type: Boolean,
            default: true,
        },
        timeLimit: {
            type: Number,
            default: 20,
        },
        multipleAttempts: {
            type: Boolean,
            default: false,
        },
        howManyAttempts: {
            type: Number,
            default: 1,
        },
        showCorrectAnswers: {
            type: String,
            default: "Immediately",
        },
        accessCode: {
            type: String,
            default: "",
        },
        oneQuestionAtATime: {
            type: Boolean,
            default: true,
        },
        webcamRequired: {
            type: Boolean,
            default: false,
        },
        lockQuestionsAfterAnswering: {
            type: Boolean,
            default: false,
        },
        dueDate: String,
        availableDate: String,
        untilDate: String,
        published: {
            type: Boolean,
            default: false,
        },
    },
    { collection: "quizzes" }
);

export default schema;