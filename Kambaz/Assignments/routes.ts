import AssignmentsDao from "./dao";
import { canEditCourse } from "../Quizzes/authorization";

export default function AssignmentRoutes(app) {
    const dao = AssignmentsDao();

    const findAssignmentsForCourse = async (req, res) => {
        const { courseId } = req.params;

        const assignments =
            await dao.findAssignmentsForCourse(courseId);

        res.json(assignments);
    };

    const createAssignmentForCourse = async (req, res) => {
        const { courseId } = req.params;

        if (!(await canEditCourse(req, courseId))) {
            return res.sendStatus(403);
        }

        const assignment = {
            ...req.body,
            course: courseId,
        };

        const newAssignment =
            await dao.createAssignment(assignment);

        res.json(newAssignment);
    };

    const deleteAssignment = async (req, res) => {
        const { assignmentId } = req.params;

        const assignment =
            await dao.findAssignmentById(assignmentId);

        if (!assignment) {
            return res.sendStatus(404);
        }

        if (!(await canEditCourse(req, assignment.course!))) {
            return res.sendStatus(403);
        }

        const status =
            await dao.deleteAssignment(assignmentId);

        res.send(status);
    };

    const updateAssignment = async (req, res) => {
        const { assignmentId } = req.params;

        const assignment =
            await dao.findAssignmentById(assignmentId);

        if (!assignment) {
            return res.sendStatus(404);
        }

        if (!(await canEditCourse(req, assignment.course!))) {
            return res.sendStatus(403);
        }

        const updates = { ...req.body };

        delete updates._id;
        delete updates.course;

        const status = await dao.updateAssignment(
            assignmentId,
            updates
        );

        res.json(status);
    };

    app.get(
        "/api/courses/:courseId/assignments",
        findAssignmentsForCourse
    );

    app.post(
        "/api/courses/:courseId/assignments",
        createAssignmentForCourse
    );

    app.delete(
        "/api/assignments/:assignmentId",
        deleteAssignment
    );

    app.put(
        "/api/assignments/:assignmentId",
        updateAssignment
    );
}