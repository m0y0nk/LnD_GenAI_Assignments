import { Router } from "express";
import { chatWithExpenseAssistant } from "../controllers/expense.controller.js";

const router = Router();

router.post("/chat", chatWithExpenseAssistant);

export default router;
