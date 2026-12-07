import ModulesDao from "./dao";
import { canEditCourse } from "../Quizzes/authorization";

export default function ModuleRoutes(app) {
    const dao = ModulesDao();

    const findModulesForCourse = async (req, res) => {
        const { courseId } = req.params;

        const modules =
            await dao.findModulesForCourse(courseId);

        res.json(modules);
    };

    const createModuleForCourse = async (req, res) => {
        const { courseId } = req.params;

        if (!(await canEditCourse(req, courseId))) {
            return res.sendStatus(403);
        }

        const created = await dao.createModule({
            ...req.body,
            course: courseId,
        });

        res.json(created);
    };

    const deleteModule = async (req, res) => {
        const { moduleId } = req.params;

        const module = await dao.findModuleById(moduleId);

        if (!module) {
            return res.sendStatus(404);
        }

        if (!(await canEditCourse(req, module.course!))) {
            return res.sendStatus(403);
        }

        const status = await dao.deleteModule(moduleId);

        res.send(status);
    };

    const updateModule = async (req, res) => {
        const { moduleId } = req.params;

        const module = await dao.findModuleById(moduleId);

        if (!module) {
            return res.sendStatus(404);
        }

        if (!(await canEditCourse(req, module.course!))) {
            return res.sendStatus(403);
        }

        const updates = { ...req.body };

        delete updates._id;
        delete updates.course;

        const status = await dao.updateModule(
            moduleId,
            updates
        );

        res.send(status);
    };

    app.get("/api/courses/:courseId/modules", findModulesForCourse);
    app.post("/api/courses/:courseId/modules", createModuleForCourse);
    app.delete("/api/modules/:moduleId", deleteModule);
    app.put("/api/modules/:moduleId", updateModule);
}