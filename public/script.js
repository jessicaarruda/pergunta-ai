const form = document.querySelector("#chat-form");
const promptInput = document.querySelector("#prompt");
const providerSelect = document.querySelector("#provider");
const submitButton = document.querySelector("#submit-button");
const conversation = document.querySelector("#conversation");
const statusMessage = document.querySelector("#status");
const app = document.querySelector(".app");

function addTurn(prompt, reply, isError) {
  const turn = document.createElement("article");
  turn.className = "turn";

  const question = document.createElement("p");
  question.className = "question";
  question.textContent = prompt;

  const answer = document.createElement("p");
  answer.className = isError ? "answer error" : "answer";
  answer.textContent = reply;

  turn.append(question, answer);
  conversation.append(turn);
  app.classList.add("has-conversation");
  turn.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();

  if (!prompt) {
    promptInput.focus();
    return;
  }

  submitButton.disabled = true;
  promptInput.disabled = true;
  providerSelect.disabled = true;
  statusMessage.hidden = false;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, provider: providerSelect.value })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Não foi possível enviar sua pergunta.");
    }

    addTurn(prompt, data.reply, false);
    promptInput.value = "";
  } catch (error) {
    const message = error instanceof TypeError
      ? "Não foi possível conectar ao serviço. Verifique sua conexão e tente novamente."
      : error.message;
    addTurn(prompt, message, true);
  } finally {
    statusMessage.hidden = true;
    submitButton.disabled = false;
    promptInput.disabled = false;
    providerSelect.disabled = false;
    promptInput.focus();
  }
});
