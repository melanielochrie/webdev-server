import QuizzesDao from "./dao";
import gradeQuiz from "./grading";
import AttemptsDao from "../Attempts/dao";

import {
    isFaculty,
    isStudent,
    canAccessCourse,
    canEditCourse,
} from "./authorization";

export default function QuizRoutes(app: any) {
    const dao = QuizzesDao();
    const attemptsDao = AttemptsDao();

    const findQuizzesForCourse = async (
        req: any,
        res: any
    ) => {
        const { courseId } = req.params;

        if (!(await canAccessCourse(req, courseId))) {
            return res.sendStatus(403);
        }

        const quizzes =
            await dao.findQuizzesForCourse(courseId);

        if (isFaculty(req)) {
            return res.json(quizzes);
        }

        const publishedQuizzes = quizzes
            .filter((quiz) => quiz.published)
            .map(({ accessCode, ...quiz }) => ({
                ...quiz,
                requiresAccessCode: Boolean(accessCode),
            }));

        res.json(publishedQuizzes);
    };

    const findQuizById = async (
        req: any,
        res: any
    ) => {
        const quiz = await dao.findQuizById(
            req.params.quizId
        );

        if (!quiz) {
            return res.sendStatus(404);
        }

        if (!(await canAccessCourse(req, quiz.course!))) {
            return res.sendStatus(403);
        }

        if (isFaculty(req)) {
            return res.json(quiz);
        }

        if (!quiz.published) {
            return res.sendStatus(403);
        }

        const { accessCode, ...studentQuiz } = quiz;

        res.json({
            ...studentQuiz,
            requiresAccessCode: Boolean(accessCode),
        });
    };

    const createQuiz = async (
        req: any,
        res: any
    ) => {
        const { courseId } = req.params;

        if (!(await canEditCourse(req, courseId))) {
            return res.sendStatus(403);
        }

        const quiz = await dao.createQuiz({
            ...req.body,
            course: courseId,
            published: false,
        });

        res.json(quiz);
    };

    const updateQuiz = async (
        req: any,
        res: any
    ) => {
        const { quizId } = req.params;

        const quiz = await dao.findQuizById(quizId);

        if (!quiz) {
            return res.sendStatus(404);
        }

        if (!(await canEditCourse(req, quiz.course!))) {
            return res.sendStatus(403);
        }

        const updates = { ...req.body };

        delete updates._id;
        delete updates.course;
        delete updates.points;
        delete updates.questionCount;
        delete updates.__v;

        const status = await dao.updateQuiz(
            quizId,
            updates
        );

        res.json(status);
    };

    const deleteQuiz = async (
        req: any,
        res: any
    ) => {
        const { quizId } = req.params;

        const quiz = await dao.findQuizById(quizId);

        if (!quiz) {
            return res.sendStatus(404);
        }

        if (!(await canEditCourse(req, quiz.course!))) {
            return res.sendStatus(403);
        }

        await attemptsDao.deleteAttemptsForQuiz(quizId);

        const status = await dao.deleteQuiz(quizId);

        res.json(status);
    };

    app.get(
        "/api/courses/:courseId/quizzes",
        findQuizzesForCourse
    );

    app.post(
        "/api/courses/:courseId/quizzes",
        createQuiz
    );

    app.get(
        "/api/quizzes/:quizId",
        findQuizById
    );

    app.put(
        "/api/quizzes/:quizId",
        updateQuiz
    );

    app.delete(
        "/api/quizzes/:quizId",
        deleteQuiz
    );

    app.post(
        "/api/quizzes/:quizId/preview",
        async (req: any, res: any) => {
            const { quizId } = req.params;
            const quiz = await dao.findQuizById(quizId);

            if (!quiz) {
                return res.sendStatus(404);
            }

            if (!(await canEditCourse(req, quiz.course!))) {
                return res.sendStatus(403);
            }

            const result = await gradeQuiz(
                quizId,
                req.body.answers || {}
            );

            res.json(result);
        }
    );

    app.get(
        "/api/quizzes/:quizId/attempt",
        async (req: any, res: any) => {
            const currentUser = req.session["currentUser"];
            const { quizId } = req.params;

            if (!currentUser) {
                return res.sendStatus(401);
            }

            const quiz = await dao.findQuizById(quizId);

            if (!quiz) {
                return res.sendStatus(404);
            }

            if (
                !isStudent(req) ||
                !quiz.published ||
                !(await canAccessCourse(req, quiz.course!))
            ) {
                return res.sendStatus(403);
            }

            const attempt = await attemptsDao.findAttempt(
                quizId,
                currentUser._id
            );

            res.json(attempt);
        }
    );

    app.post(
        "/api/quizzes/:quizId/submit",
        async (req: any, res: any) => {
            const currentUser = req.session["currentUser"];
            const { quizId } = req.params;

            if (!currentUser) {
                return res.sendStatus(401);
            }

            if (!isStudent(req)) {
                return res.sendStatus(403);
            }

            const quiz = await dao.findQuizById(quizId);

            if (!quiz) {
                return res.sendStatus(404);
            }

            if (!(await canAccessCourse(req, quiz.course!))) {
                return res.sendStatus(403);
            }

            if (!quiz.published) {
                return res.status(403).json({
                    message: "This quiz is not published.",
                });
            }

            const now = new Date();

            if (
                quiz.availableDate &&
                now < new Date(quiz.availableDate)
            ) {
                return res.status(403).json({
                    message: "This quiz is not available yet.",
                });
            }

            if (
                quiz.untilDate &&
                now > new Date(quiz.untilDate)
            ) {
                return res.status(403).json({
                    message: "This quiz is closed.",
                });
            }

            const previousAttempt =
                await attemptsDao.findAttempt(
                    quizId,
                    currentUser._id
                );

            const attemptCount =
                previousAttempt
                    ? previousAttempt.attemptCount
                    : 0;

            const allowedAttempts = quiz.multipleAttempts
                ? quiz.howManyAttempts
                : 1;

            if (attemptCount >= allowedAttempts) {
                return res.status(403).json({
                    message: "No attempts remaining.",
                });
            }

            const answers = req.body.answers || {};

            const result = await gradeQuiz(
                quizId,
                answers
            );

            const attempt = {
                quiz: quizId,
                user: currentUser._id,
                attemptCount: attemptCount + 1,
                score: result.score,
                totalPoints: result.totalPoints,
                answers,
                results: result.results,
                submittedAt: new Date(),
            };

            if (previousAttempt) {
                await attemptsDao.updateAttempt(
                    quizId,
                    currentUser._id,
                    attempt
                );
            } else {
                await attemptsDao.createAttempt(attempt);
            }

            res.json(attempt);
        }
    );
}