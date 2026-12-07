import UsersDao from "./dao";

export default function UserRoutes(app) {
  const dao = UsersDao();

  const findUserById = async (req, res) => {
    const user = await dao.findUserById(req.params.userId);
    res.json(user);
  };

  const findAllUsers = async (req, res) => {
    const { role, name } = req.query;

    if (role) {
      const users = await dao.findUsersByRole(role);
      res.json(users);
      return;
    }

    if (name) {
      const users = await dao.findUsersByPartialName(name);
      res.json(users);
      return;
    }

    const users = await dao.findAllUsers();
    res.json(users);
  };

  const createUser = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (currentUser?.role !== "ADMIN") {
      return res.sendStatus(403);
    }

    const user = await dao.createUser(req.body);
    res.json(user);
  };

  const signin = async (req, res) => {
    const { username, password } = req.body;

    const currentUser =
      await dao.findUserByCredentials(username, password);

    if (currentUser) {
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } else {
      res.status(401).json({
        message: "Unable to login. Try again later.",
      });
    }
  };

  const signup = async (req, res) => {
    const user = await dao.findUserByUsername(
      req.body.username
    );

    if (user) {
      return res.status(400).json({
        message: "Username already in use",
      });
    }

    const role = req.body.role || "STUDENT";

    if (role !== "STUDENT" && role !== "FACULTY") {
      return res.status(400).json({
        message: "Invalid signup role",
      });
    }

    const currentUser = await dao.createUser({
      ...req.body,
      role,
    });

    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };

  const profile = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      return res.sendStatus(401);
    }

    res.json(currentUser);
  };

  const signout = async (req, res) => {
    req.session.destroy();
    res.sendStatus(200);
  };

  const updateUser = async (req, res) => {
    const currentUser = req.session["currentUser"];
    const userId = req.params.userId;

    if (!currentUser) {
      return res.sendStatus(401);
    }

    if (
      currentUser._id !== userId &&
      currentUser.role !== "ADMIN"
    ) {
      return res.sendStatus(403);
    }

    const userUpdates = { ...req.body };

    delete userUpdates._id;

    if (currentUser.role !== "ADMIN") {
      delete userUpdates.role;
    }

    await dao.updateUser(userId, userUpdates);

    const updatedUser = await dao.findUserById(userId);

    if (currentUser._id === userId) {
      req.session["currentUser"] = updatedUser;
    }

    res.json(updatedUser);
  };

  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.post("/api/users", createUser);
  app.get("/api/users/profile", profile);
  app.put("/api/users/:userId", updateUser);
  app.get("/api/users", findAllUsers);
  app.get("/api/users/:userId", findUserById);

  app.delete("/api/users/:userId", async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (currentUser?.role !== "ADMIN") {
      return res.sendStatus(403);
    }

    const status = await dao.deleteUser(req.params.userId);

    res.json(status);
  });
}