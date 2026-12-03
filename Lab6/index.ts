
import mongoose from "mongoose";
import TodoRoutes from "./Todos/routes";

export default function Lab6(app) {
    app.get("/lab6/status", (req, res) => {
        res.json({
            mongo: mongoose.connection.readyState === 1,
            note: process.env.DATABASE_CONNECTION_STRING
                ? "DATABASE_CONNECTION_STRING is configured"
                : "DATABASE_CONNECTION_STRING is not set",
        });
    });

    TodoRoutes(app);
}
