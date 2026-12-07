import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function ModulesDao() {
    function findModulesForCourse(courseId) {
        return model.find({ course: courseId });
    }

    function createModule(module) {
        const newModule = { ...module, _id: uuidv4() };
        return model.create(newModule);
    }

    function deleteModule(moduleId) {
        return model.deleteOne({ _id: moduleId });
    }

    function updateModule(moduleId, moduleUpdates) {
        return model.updateOne(
            { _id: moduleId },
            { $set: moduleUpdates }
        );
    }

    function findModuleById(moduleId: string) {
        return model.findById(moduleId);
    }

    return {
        findModulesForCourse,
        createModule,
        deleteModule,
        updateModule,
        findModuleById,
    };
}