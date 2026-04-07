import { Router } from "express";
import {
  createCase,
  getCases,
  getCaseById,
  updateCase,
  deleteCase,
} from "../controllers/caseController";
import { requireAdmin } from "../middleware/role";

const router = Router();

router.post("/", createCase);
router.get("/", getCases);
router.get("/:id", getCaseById);
router.put("/:id", updateCase);
router.delete("/:id", requireAdmin, deleteCase);

export default router;
