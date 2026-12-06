import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function AttemptsDao() {

    function findAttempt(
        quizId: string,
        userId: string
    ) {
        return model.findOne({
            quiz: quizId,
            user: userId,
        });
    }

    function createAttempt(attempt: any) {
        return model.create({
            ...attempt,
            _id: uuidv4(),
        });
    }

    function updateAttempt(
        quizId: string,
        userId: string,
        attempt: any
    ) {
        return model.updateOne(
            {
                quiz: quizId,
                user: userId,
            },
            {
                $set: attempt,
            }
        );
    }

    function deleteAttemptsForQuiz(quizId: string) {
        return model.deleteMany({
            quiz: quizId,
        });
    }

    return {
        findAttempt,
        createAttempt,
        updateAttempt,
        deleteAttemptsForQuiz,
    };
}