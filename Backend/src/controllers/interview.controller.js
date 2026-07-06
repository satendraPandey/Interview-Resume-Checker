const pdfParse = require("pdf-parse")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")

const JOB_DESCRIPTION_MAX_LENGTH = 5000
const SELF_DESCRIPTION_MAX_LENGTH = 3000


async function extractResumeText(fileBuffer) {
    const parser = new pdfParse.PDFParse({ data: Uint8Array.from(fileBuffer) })

    try {
        const result = await parser.getText()
        return result.text
    } catch (err) {
        const error = new Error("Could not read the uploaded PDF. Please upload a valid PDF resume.")
        error.status = 400
        throw error
    } finally {
        await parser.destroy().catch(() => { })
    }
}


/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterviewReportController(req, res) {

    const jobDescription = (req.body.jobDescription || "").trim()
    const selfDescription = (req.body.selfDescription || "").trim()

    if (!jobDescription) {
        return res.status(400).json({
            message: "Job description is required."
        })
    }

    if (jobDescription.length > JOB_DESCRIPTION_MAX_LENGTH) {
        return res.status(400).json({
            message: `Job description must be ${JOB_DESCRIPTION_MAX_LENGTH} characters or fewer.`
        })
    }

    if (selfDescription.length > SELF_DESCRIPTION_MAX_LENGTH) {
        return res.status(400).json({
            message: `Self description must be ${SELF_DESCRIPTION_MAX_LENGTH} characters or fewer.`
        })
    }

    if (!req.file && !selfDescription) {
        return res.status(400).json({
            message: "Please upload a resume or provide a self description."
        })
    }

    const resume = req.file ? await extractResumeText(req.file.buffer) : ""

    const interviewReportByAi = await generateInterviewReport({
        resume,
        selfDescription,
        jobDescription
    })

    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        resume,
        selfDescription,
        jobDescription,
        ...interviewReportByAi
    })

    res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport
    })

}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
  
    const { interviewReportId } = req.params

    // scoped to the logged in user — report ids must not leak other users' resumes
    const interviewReport = await interviewReportModel.findOne({ _id: interviewReportId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)
}

module.exports = { generateInterviewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }
