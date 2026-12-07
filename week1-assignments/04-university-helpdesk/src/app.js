import express from "express"
import router from "./routes/helpdesk.routes.js"

const app = express()
app.use(express.json())

app.use('/helpdesk', router)

app.get('/health', (req, res) => {
    res.status(200).json({ message: "ok" })
})

export default app