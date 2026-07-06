const mongoose = require("mongoose")



async function connectToDB() {

    try {
        await mongoose.connect(process.env.MONGO_URI)

        console.log("Connected to Database")
    }
    catch (err) {
        // without a database every request fails anyway — better to fail fast
        console.error("Failed to connect to database:", err.message)
        process.exit(1)
    }
}

module.exports = connectToDB
