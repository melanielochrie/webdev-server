import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app) {
    const dao = EnrollmentsDao();

    const findEnrollmentsForUser = async (req, res) => {
        const { uid } = req.params;
        const currentUser = req.session["currentUser"];

        if (!currentUser) {
            return res.sendStatus(401);
        }

        if (
            currentUser._id !== uid &&
            currentUser.role !== "ADMIN"
        ) {
            return res.sendStatus(403);
        }

        const enrollments =
            await dao.findEnrollmentsForUser(uid);

        res.json(enrollments);
    };

    const enrollIntoCourse = async (req, res) => {
        const { uid, cid } = req.params;
        const currentUser = req.session["currentUser"];

        if (!currentUser) {
            return res.sendStatus(401);
        }

        if (
            currentUser._id !== uid ||
            currentUser.role !== "STUDENT"
        ) {
            return res.sendStatus(403);
        }

        const enrollment =
            await dao.enrollUserInCourse(uid, cid);

        res.json(enrollment);
    };

    const unenrollFromCourse = async (req, res) => {
        const { uid, cid } = req.params;
        const currentUser = req.session["currentUser"];

        if (!currentUser) {
            return res.sendStatus(401);
        }

        if (
            currentUser._id !== uid ||
            currentUser.role !== "STUDENT"
        ) {
            return res.sendStatus(403);
        }

        await dao.unenrollUserFromCourse(uid, cid);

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