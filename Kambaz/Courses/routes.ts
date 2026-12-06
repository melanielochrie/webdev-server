import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import {
    isFaculty,
    canEditCourse,
} from "../Quizzes/authorization";

export default function CourseRoutes(app) {
    const dao = CoursesDao();
    const enrollmentsDao = EnrollmentsDao();

    const findAllCourses = async (req, res) => {
        const courses = await dao.findAllCourses();
        res.send(courses);
    };

    const findCourseById = async (req, res) => {
        const course = await dao.findCourseById(
            req.params.courseId
        );

        res.json(course);
    };

    const findCoursesForEnrolledUser = async (req, res) => {
        let { userId } = req.params;

        if (userId === "current") {
            const currentUser = req.session["currentUser"];

            if (!currentUser) {
                res.sendStatus(401);
                return;
            }

            userId = currentUser._id;
        }

        const courses =
            await enrollmentsDao.findCoursesForUser(userId);

        res.json(courses);
    };

    const findUsersForCourse = async (req, res) => {
        const { cid } = req.params;
        const users =
            await enrollmentsDao.findUsersForCourse(cid);

        res.json(users);
    };

    const createCourse = async (req, res) => {
        if (!isFaculty(req)) {
            return res.sendStatus(403);
        }

        const currentUser = req.session["currentUser"];

        const newCourse = await dao.createCourse(req.body);

        await enrollmentsDao.enrollUserInCourse(
            currentUser._id,
            newCourse._id
        );

        res.json(newCourse);
    };

    const deleteCourse = async (req, res) => {
        const { courseId } = req.params;

        if (!(await canEditCourse(req, courseId))) {
            return res.sendStatus(403);
        }

        await enrollmentsDao.unenrollAllUsersFromCourse(
            courseId
        );

        const status = await dao.deleteCourse(courseId);

        res.send(status);
    };

    const updateCourse = async (req, res) => {
        const { courseId } = req.params;

        if (!(await canEditCourse(req, courseId))) {
            return res.sendStatus(403);
        }

        const courseUpdates = { ...req.body };

        delete courseUpdates._id;

        const status = await dao.updateCourse(
            courseId,
            courseUpdates
        );

        res.send(status);
    };

    app.get("/api/courses", findAllCourses);
    app.get("/api/courses/:courseId", findCourseById);
    app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
    app.get("/api/courses/:cid/users", findUsersForCourse);
    app.post("/api/courses", createCourse);
    app.delete("/api/courses/:courseId", deleteCourse);
    app.put("/api/courses/:courseId", updateCourse);
}