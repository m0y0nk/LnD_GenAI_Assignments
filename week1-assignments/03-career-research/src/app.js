import express from 'express'
import router from './routers/career.routes.js'

const app = express()
app.use(express.json())

app.get('/health', (req, res) => {
    res.status(200).json({
        message: "Career Research app is healthy!"
    })
})

app.use('/career', router)

export default app;