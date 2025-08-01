document.getElementById("chat-button").addEventListener("click", () => {
  document.getElementById("chat-window").classList.toggle("hidden");
});

let sessionId;

async function getSession() {
  const res = await fetch("/session");
  const data = await res.json();
  sessionId = data.sessionId;
}

getSession(); // Initialize on load

function sendMessage() {
  const input = document.getElementById("user-input");
  const message = input.value.trim();
  if (!message) return;

  addMessage("user", message);
  input.value = "";

  fetch("/message", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  })
    .then((res) => res.json())
    .then((data) => {
      const botReply = data.output.generic[0]?.text || "Sorry, I didn't understand that.";
      addMessage("bot", botReply);
    })
    .catch((err) => {
      console.error("Error:", err);
      addMessage("bot", "Something went wrong. Please try again.");
    });
}

function addMessage(sender, text) {
  const messageEl = document.createElement("div");
  messageEl.className = `message ${sender}`;
  messageEl.textContent = text;
  document.getElementById("chat-messages").appendChild(messageEl);
  messageEl.scrollIntoView({ behavior: "smooth" });
}
