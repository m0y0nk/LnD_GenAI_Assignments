import { Router } from "express";
import { chatWithShoppingAdvisor } from "../controllers/shopping.controller.js";

const router = Router();

router.post("/chat", chatWithShoppingAdvisor);

export default router;
