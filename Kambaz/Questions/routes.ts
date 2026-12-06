import QuestionsDao from "./dao";

export default function QuestionRoutes(app: any) {
    const dao = QuestionsDao();

    const findQuestionsForQuiz = async (
        req: any,
        res: any
    ) => {
        const { quizId } = req.params;

        const questions =
            await dao.findQuestionsForQuiz(quizId);

        res.json(questions);
    };

    const createQuestion = async (
        req: any,
        res: any
    ) => {
        const { quizId } = req.params;

        const question = await dao.createQuestion({
            ...req.body,
            quiz: quizId,
        });

        res.json(question);
    };

    const updateQuestion = async (
        req: any,
        res: any
    ) => {
        const { questionId } = req.params;

        const status = await dao.updateQuestion(
            questionId,
            req.body
        );

        res.json(status);
    };

    const deleteQuestion = async (
        req: any,
        res: any
    ) => {
        const { questionId } = req.params;

        const status =
            await dao.deleteQuestion(questionId);

        res.json(status);
    };

    app.get(
        "/api/quizzes/:quizId/questions",
        findQuestionsForQuiz
    );

    app.post(
        "/api/quizzes/:quizId/questions",
        createQuestion
    );

    app.put(
        "/api/questions/:questionId",
        updateQuestion
    );

    app.delete(
        "/api/questions/:questionId",
        deleteQuestion
    );
}