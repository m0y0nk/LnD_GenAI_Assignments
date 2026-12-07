import { Router } from "express";
import { chatWithHelpdesk } from "../controllers/helpdesk.controller.js";

const router = Router();

router.post("/chat", chatWithHelpdesk);

export default router;
