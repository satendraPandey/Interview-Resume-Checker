const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")

const app = express()

app.use(express.json({ limit: "100kb" }))
app.use(cookieParser())
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}))


/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)



/* 404 for unknown routes */
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" })
})


/* global error handler — Express 5 forwards rejected promises from async handlers here */
app.use((err, req, res, next) => {

    if (err.name === "MulterError") {
        const message = err.code === "LIMIT_FILE_SIZE"
            ? "Resume file must be 5MB or smaller"
            : err.message
        return res.status(400).json({ message })
    }

    if (err.name === "CastError") {
        return res.status(400).json({ message: "Invalid id format" })
    }

    if (err.status) {
        return res.status(err.status).json({ message: err.message })
    }

    console.error(err)
    res.status(500).json({ message: "Something went wrong. Please try again later." })
})


module.exports = app

