import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app, db) {
    const dao = EnrollmentsDao(db);

    const findEnrollmentsForUser = (req, res) => {
        const { uid } = req.params;
        res.json(dao.findEnrollmentsForUser(uid));
    };

    const enrollIntoCourse = (req, res) => {
        const { uid, cid } = req.params;
        const enrollment = dao.enrollUserInCourse(uid, cid);
        res.json(enrollment);
    };

    const unenrollFromCourse = (req, res) => {
        const { uid, cid } = req.params;
        dao.unenrollUserFromCourse(uid, cid);
        res.sendStatus(200);
    };

    app.get(
        "/api/users/:uid/enrollments",
        findEnrollmentsForUser
    );

    app.post(
        "/api/users/:uid/courses/:cid",
        enrollIntoCourse
    );

    app.delete(
        "/api/users/:uid/courses/:cid",
        unenrollFromCourse
    );
}