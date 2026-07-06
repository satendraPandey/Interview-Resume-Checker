const rateLimit = require("express-rate-limit")

/* login/register are brute-forceable — keep attempts per IP low */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts. Please try again in a few minutes." }
})

/* every AI generation costs API credits — cap how often one IP can trigger it */
const aiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Generation limit reached. Please try again later." }
})

module.exports = { authLimiter, aiLimiter }
