import express from "express"
import router from "./routes/interview.routes.js"

const app = express()
app.use(express.json())

app.use('/interview', router)

app.get('/health', (req, res) => {
    res.status(200).json({
        message: 'Server is running'
    })
})

export default app