import model from "./model";
import questionModel from "../Questions/model";
import { v4 as uuidv4 } from "uuid";

export default function QuizzesDao() {

    async function addQuestionStats(quiz: any) {
        const questions = await questionModel.find({
            quiz: quiz._id,
        });

        const points = questions.reduce(
            (total, question) => total + question.points,
            0
        );

        return {
            ...quiz.toObject(),
            points,
            questionCount: questions.length,
        };
    }

    async function findQuizzesForCourse(courseId: string) {
        const quizzes = await model.find({
            course: courseId,
        });

        return Promise.all(
            quizzes.map((quiz) => addQuestionStats(quiz))
        );
    }

    async function findQuizById(quizId: string) {
        const quiz = await model.findById(quizId);

        if (!quiz) {
            return null;
        }

        return addQuestionStats(quiz);
    }

    function createQuiz(quiz: any) {
        return model.create({
            ...quiz,
            _id: uuidv4(),
        });
    }

    async function deleteQuiz(quizId: string) {
        await questionModel.deleteMany({
            quiz: quizId,
        });

        return model.deleteOne({
            _id: quizId,
        });
    }

    function updateQuiz(
        quizId: string,
        quizUpdates: any
    ) {
        return model.updateOne(
            { _id: quizId },
            { $set: quizUpdates }
        );
    }

    return {
        findQuizzesForCourse,
        findQuizById,
        createQuiz,
        deleteQuiz,
        updateQuiz,
    };
}