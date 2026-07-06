const multer = require("multer")


const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB — matches the limit shown in the UI
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype !== "application/pdf") {
            const err = new Error("Only PDF resumes are supported")
            err.status = 400
            return cb(err)
        }
        cb(null, true)
    }
})


module.exports = upload
