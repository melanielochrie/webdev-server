import { v4 as uuidv4 } from "uuid";

export default function EnrollmentsDao(db) {
    function enrollUserInCourse(userId, courseId) {
        const { enrollments } = db;

        const existing = enrollments.find(
            (enrollment) =>
                enrollment.user === userId &&
                enrollment.course === courseId
        );

        if (existing) return existing;

        const newEnrollment = {
            _id: uuidv4(),
            user: userId,
            course: courseId,
        };

        enrollments.push(newEnrollment);
        return newEnrollment;
    }

    function unenrollUserFromCourse(userId, courseId) {
        db.enrollments = db.enrollments.filter(
            (enrollment) =>
                !(
                    enrollment.user === userId &&
                    enrollment.course === courseId
                )
        );
    }

    function findEnrollmentsForUser(userId) {
        return db.enrollments.filter(
            (enrollment) => enrollment.user === userId
        );
    }

    return {
        enrollUserInCourse,
        unenrollUserFromCourse,
        findEnrollmentsForUser,
    };
}