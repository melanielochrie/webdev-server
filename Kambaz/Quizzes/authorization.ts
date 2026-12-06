import EnrollmentsDao from "../Enrollments/dao";

const enrollmentsDao = EnrollmentsDao();

export function isFaculty(req: any) {
    const currentUser = req.session["currentUser"];

    return currentUser?.role === "FACULTY";
}

export function isStudent(req: any) {
    const currentUser = req.session["currentUser"];

    return currentUser?.role === "STUDENT";
}

export async function canAccessCourse(
    req: any,
    courseId: string
) {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
        return false;
    }

    const enrollments =
        await enrollmentsDao.findEnrollmentsForUser(
            currentUser._id
        );

    return enrollments.some(
        (enrollment) =>
            String(enrollment.course) === String(courseId)
    );
}

export async function canEditCourse(
    req: any,
    courseId: string
) {
    if (!isFaculty(req)) {
        return false;
    }

    return canAccessCourse(req, courseId);
}