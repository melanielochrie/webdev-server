import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function QuestionsDao() {

    function findQuestionsForQuiz(quizId: string) {
        return model.find({ quiz: quizId });
    }

    function findQuestionById(questionId: string) {
        return model.findById(questionId);
    }

    function createQuestion(question: any) {
        return model.create({
            ...question,
            _id: uuidv4(),
        });
    }

    function updateQuestion(
        questionId: string,
        question: any
    ) {
        return model.updateOne(
            { _id: questionId },
            { $set: question }
        );
    }

    function deleteQuestion(questionId: string) {
        return model.deleteOne({
            _id: questionId,
        });
    }

    return {
        findQuestionsForQuiz,
        findQuestionById,
        createQuestion,
        updateQuestion,
        deleteQuestion,
    };
}