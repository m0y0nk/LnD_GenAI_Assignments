import app from "./src/app.js";
import "dotenv/config"

const port = process.env.PORT || 3000

app.listen(port, () => {
    console.log(`Customer Support app listening on ${port}`)
})