import QuizzesDao from "./dao";

export default function QuizRoutes(app) {
    const dao = QuizzesDao();

    const findQuizzesForCourse = async (req, res) => {
        const { courseId } = req.params;
        const quizzes = await dao.findQuizzesForCourse(courseId);
        res.json(quizzes);
    };

    const findQuizById = async (req, res) => {
        const { quizId } = req.params;
        const quiz = await dao.findQuizById(quizId);
        res.json(quiz);
    };

    const createQuizForCourse = async (req, res) => {
        const { courseId } = req.params;

        const quiz = {
            ...req.body,
            course: courseId,
        };

        const newQuiz = await dao.createQuiz(quiz);
        res.json(newQuiz);
    };

    const deleteQuiz = async (req, res) => {
        const { quizId } = req.params;
        const status = await dao.deleteQuiz(quizId);
        res.json(status);
    };

    const updateQuiz = async (req, res) => {
        const { quizId } = req.params;
        const status = await dao.updateQuiz(quizId, req.body);
        res.json(status);
    };

    app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
    app.get("/api/quizzes/:quizId", findQuizById);
    app.post("/api/courses/:courseId/quizzes", createQuizForCourse);
    app.delete("/api/quizzes/:quizId", deleteQuiz);
    app.put("/api/quizzes/:quizId", updateQuiz);
}