import express from "express";
import router from "./routes/support.routes.js";

const app = express()

app.use(express.json())

app.use("/support", router)

app.get("/health", (req, res) => {
    res.json({
        "message": "Server is running"
    })
})

export default app;