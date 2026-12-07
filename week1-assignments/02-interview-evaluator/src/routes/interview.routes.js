import { Router } from "express";
import { evaluateCandidate } from "../controllers/interview.controller.js";

const router = Router()

router.post('/evaluate', evaluateCandidate)

export default router