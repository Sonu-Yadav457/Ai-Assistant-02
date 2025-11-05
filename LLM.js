// My api key = AIzaSyDV_x8jaeeX7Q4WCb_y_4TKtmWbcwUH1cw

import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";

const ai = new GoogleGenAI({ apiKey:"AIzaSyDV_x8jaeeX7Q4WCb_y_4TKtmWbcwUH1cw"});
const History = [];

async function main() {
    const userProblem = readlineSync.question("Ask me anything-->");
    await chatting(userProblem);
    main();   
}


async function chatting(userProblem) {
    History.push({
        role:"user",
        parts:[{text:userProblem}],
    })
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: History
  });
  History.push({
        role:"model",
        parts:[{text:response.text}],
    })

  console.log(response.text);
}

main();