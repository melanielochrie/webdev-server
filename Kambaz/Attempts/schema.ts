import mongoose from "mongoose";

const schema = new mongoose.Schema(
    {
        _id: String,
        quiz: String,
        user: String,

        attemptCount: {
            type: Number,
            default: 1,
        },

        score: {
            type: Number,
            default: 0,
        },

        totalPoints: {
            type: Number,
            default: 0,
        },

        answers: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },

        results: {
            type: [mongoose.Schema.Types.Mixed],
            default: [],
        },

        submittedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { collection: "attempts" }
);

schema.index(
    { quiz: 1, user: 1 },
    { unique: true }
);

export default schema;