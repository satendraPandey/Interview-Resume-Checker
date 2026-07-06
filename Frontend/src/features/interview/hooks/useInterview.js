import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf } from "../services/interview.api"
import { useContext, useState } from "react"
import { InterviewContext } from "../interview.context"
import { getApiErrorMessage } from "../../../lib/api"


export const useInterview = () => {

    const context = useContext(InterviewContext)

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports } = context
    const [ downloading, setDownloading ] = useState(false) // pdf download has its own flag so the page stays visible
    const [ error, setError ] = useState(null)

    /* all fetchers return null on failure — callers must check before navigating */

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true)
        setError(null)
        try {
            const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (err) {
            setError(getApiErrorMessage(err, "Failed to generate the report. Please try again."))
            return null
        } finally {
            setLoading(false)
        }
    }

    const getReportById = async (interviewId) => {
        setLoading(true)
        setError(null)
        try {
            const response = await getInterviewReportById(interviewId)
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (err) {
            setError(getApiErrorMessage(err, "Failed to load the report."))
            return null
        } finally {
            setLoading(false)
        }
    }

    const getReports = async () => {
        setError(null)
        try {
            const response = await getAllInterviewReports()
            setReports(response.interviewReports)
            return response.interviewReports
        } catch (err) {
            setError(getApiErrorMessage(err, "Failed to load your reports."))
            return null
        }
    }

    const getResumePdf = async (interviewReportId) => {
        setDownloading(true)
        setError(null)
        try {
            const pdfBlob = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([ pdfBlob ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.download = `resume_${interviewReportId}.pdf`
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        }
        catch (err) {
            setError(getApiErrorMessage(err, "Failed to generate the resume PDF. Please try again."))
        } finally {
            setDownloading(false)
        }
    }

    return { loading, downloading, error, report, reports, generateReport, getReportById, getReports, getResumePdf }

}
