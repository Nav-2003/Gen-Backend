import axios from "axios";

function cleanGeminiResponse(text) {
    text = text.trim();
    text = text.replace(/^```json\s*/i, "");
    text = text.replace(/```$/i, "");
    return text.trim();
  }
export default async function toGeminiAi(script,log) {
    const response=await axios.put("http://localhost:5000/toGeminiAi",{script,log});
    console.log("RESPONSE:");
    const cleaned = cleanGeminiResponse(response.data.pipeLineInfo);
    const json = JSON.parse(cleaned);
    return json;
}
