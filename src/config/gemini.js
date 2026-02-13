import { GoogleGenerativeAI } from "@google/generative-ai"

const apiKey = import.meta.env.VITE_GEMINI_API_KEY
const genAI = new GoogleGenerativeAI(apiKey)

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
})

async function run(prompt) {
  try {
    const result = await model.generateContent(prompt)
    const response =  result.response.text()
    return response
  } catch (error) {
    console.error("Gemini API error:", error)
    return null
  }
}

export default run