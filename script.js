const API_KEY = "AIzaSyDV_x8jaeeX7Q4WCb_y_4TKtmWbcwUH1cw"; // Replace with your actual key

const sendBtn = document.getElementById("send-btn");
const userInput = document.getElementById("user-input");
const messagesContainer = document.getElementById("messages");
const newChatBtn = document.getElementById("new-chat");
const chatHistory = document.getElementById("chat-history");
const username = document.getElementById("username");
const profilePic = document.getElementById("profile-pic");

let History = [];
let ChatSessions = [];
let currentChatId = null;

// Load username and profile pic
username.textContent = localStorage.getItem("username") || "Guest";
const savedPic = localStorage.getItem("profilePic");
if (savedPic) profilePic.src = savedPic;

username.addEventListener("click", () => {
  const name = prompt("Enter new username:");
  if (name) {
    username.textContent = name;
    localStorage.setItem("username", name);
  }
});

profilePic.addEventListener("click", () => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        profilePic.src = reader.result;
        localStorage.setItem("profilePic", reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  input.click();
});

// Chat sending
document.getElementById("chat-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const userMsg = userInput.value.trim();
  if (!userMsg) return;

  appendMessage(userMsg, "user");
  userInput.value = "";
  History.push({ role: "user", parts: [{ text: userMsg }] });

  const loading = appendMessage("...", "bot", true); // placeholder for typing

  const payload = { contents: History };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );

  const data = await res.json();
  const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "⚠️ No response";
  History.push({ role: "model", parts: [{ text: aiText }] });

  loading.remove(); // remove typing
  appendMessage(aiText, "bot");

  // Generate title
  if (History.length === 2 && currentChatId === null) {
    const title = generateTitle(userMsg);
    const id = Date.now();
    ChatSessions.push({ id, title, messages: [...History] });
    currentChatId = id;
    const chatItem = document.createElement("div");
    chatItem.className = "chat-title";
    chatItem.textContent = title;
    chatItem.onclick = () => loadChat(id);
    chatHistory.appendChild(chatItem);
  }
});

function appendMessage(text, sender, isTyping = false) {
  const msg = document.createElement("div");
  msg.className = `message ${sender}`;
  if (isTyping) {
    msg.textContent = text;
    msg.classList.add("typing");
  } else if (sender === "bot") {
    let index = 0;
    const interval = setInterval(() => {
      msg.textContent += text.charAt(index);
      index++;
      if (index >= text.length) clearInterval(interval);
    }, 15);
  } else {
    msg.textContent = text;
  }
  messagesContainer.appendChild(msg);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  return msg;
}

function generateTitle(text) {
  text = text.toLowerCase();
  if (text.includes("code")) return "Coding";
  if (text.includes("ai")) return "AI Chat";
  if (text.includes("life")) return "Life Talk";
  if (text.includes("career")) return "Career Advice";
  return text.split(" ").slice(0, 3).join(" ") + "...";
}

function loadChat(id) {
  const session = ChatSessions.find((c) => c.id === id);
  if (!session) return;
  currentChatId = id;
  History = [...session.messages];
  messagesContainer.innerHTML = "";
  for (let msg of History) {
    appendMessage(msg.parts[0].text, msg.role === "user" ? "user" : "bot");
  }
}

newChatBtn.addEventListener("click", () => {
  History = [];
  currentChatId = null;
  messagesContainer.innerHTML = "";
});
