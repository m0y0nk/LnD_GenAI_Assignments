import express from "express";
import { generateReply } from "../controllers/support.controllers.js"

const router = express.Router();

router.post("/reply", generateReply)

export default router;
