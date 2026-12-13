const express = require("express");
const taskController = require("../controllers/taskController");
const router = express.Router();

router.post("/bulk", taskController.bulkCreate);
router.get("/", taskController.index);
router.get("/:id", taskController.show);
router.post("/", taskController.create);
router.patch("/:id", taskController.update);
router.patch("/:id/trash", taskController.deleteTask);
router.patch("/:id/restore", taskController.restoreTask);
router.delete("/:id/permanent", taskController.deleteTaskPerm);
router.delete("/emptytrash", taskController.emptyTrash);

module.exports = router;