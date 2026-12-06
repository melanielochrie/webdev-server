import QuestionsDao from "../Questions/dao";

const questionsDao = QuestionsDao();

export default async function gradeQuiz(
    quizId: string,
    answers: any
) {
    const questions =
        await questionsDao.findQuestionsForQuiz(quizId);

    let score = 0;
    let totalPoints = 0;

    const results = questions.map((question) => {
        const answer = answers[question._id];

        let correct = false;

        totalPoints += question.points;

        if (question.questionType === "Multiple Choice") {
            correct = answer === question.correctAnswer;
        }

        if (question.questionType === "True/False") {
            correct = answer === question.correctBoolean;
        }

        if (question.questionType === "Fill in the Blank") {
            if (
                typeof answer === "string" &&
                answer.trim() !== ""
            ) {
                correct = question.correctAnswers.some(
                    (correctAnswer) =>
                        correctAnswer.trim().toLowerCase() ===
                        answer.trim().toLowerCase()
                );
            }
        }

        if (correct) {
            score += question.points;
        }

        return {
            questionId: question._id,
            title: question.title,
            question: question.question,
            questionType: question.questionType,
            answer,
            correct,
            points: question.points,
            earnedPoints: correct ? question.points : 0,
        };
    });

    return {
        score,
        totalPoints,
        results,
    };
}