import express from "express";
import router from "./routes/shopping.routes.js";

const app = express();
app.use(express.json());

app.use("/shopping", router);

app.get("/health", (req, res) => {
  res.status(200).json({ message: "ok" });
});

export default app;
