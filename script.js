function login() {
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  const name = nameInput ? nameInput.value.trim() : "";
  const email = emailInput ? emailInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value.trim() : "";

  if (!name || !email || !password) {
    alert("Please fill in all fields.");
    return;
  }

  localStorage.setItem("userName", name);
  localStorage.setItem("userEmail", email);

  window.location.href = "dashboard.html";
}

function signup() {
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  const name = nameInput ? nameInput.value.trim() : "";
  const email = emailInput ? emailInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value.trim() : "";

  if (!name || !email || !password) {
    alert("Please fill in all fields before signing up.");
    return;
  }

  localStorage.setItem("userName", name);
  localStorage.setItem("userEmail", email);

  alert("Sign up successful. Please continue.");
  window.location.href = "dashboard.html";
}

function loadWelcome() {
  const userName = localStorage.getItem("userName");

  if (!userName) {
    window.location.href = "index.html";
    return;
  }

  const welcomeText = document.getElementById("welcomeText");
  if (welcomeText) {
    welcomeText.innerText = `Welcome, ${userName} ✨`;
  }
}

function logout() {
  localStorage.removeItem("userName");
  localStorage.removeItem("userEmail");
  window.location.href = "index.html";
}

function clearAll() {
  const codeInput = document.getElementById("codeInput");
  const error = document.getElementById("error");
  const fixedCode = document.getElementById("fixedCode");
  const explanation = document.getElementById("explanation");
  const statusBadge = document.getElementById("statusBadge");
  const loadingBar = document.getElementById("loadingBar");

  if (codeInput) codeInput.value = "";
  if (error) error.innerText = "No analysis yet.";
  if (fixedCode) fixedCode.innerText = "";
  if (explanation) explanation.innerText = "Your explanation will appear here.";
  if (statusBadge) statusBadge.innerText = "Ready";
  if (loadingBar) loadingBar.classList.add("hidden");
}

async function copyFixedCode() {
  const fixedCode = document.getElementById("fixedCode")?.innerText.trim();

  if (!fixedCode) {
    alert("No fixed code available to copy.");
    return;
  }

  try {
    await navigator.clipboard.writeText(fixedCode);
    alert("Fixed code copied successfully.");
  } catch (err) {
    alert("Copy failed.");
  }
}

async function fixCode() {
  const code = document.getElementById("codeInput")?.value.trim();
  const language = document.getElementById("language")?.value;

  if (!code) {
    alert("Please paste your code first.");
    return;
  }

  const loadingBar = document.getElementById("loadingBar");
  const statusBadge = document.getElementById("statusBadge");
  const errorBox = document.getElementById("error");
  const fixedCodeBox = document.getElementById("fixedCode");
  const explanationBox = document.getElementById("explanation");

  if (loadingBar) loadingBar.classList.remove("hidden");
  if (statusBadge) statusBadge.innerText = "Analyzing...";
  if (errorBox) errorBox.innerText = "";
  if (fixedCodeBox) fixedCodeBox.innerText = "";
  if (explanationBox) explanationBox.innerText = "";

  try {
    const response = await fetch("http://localhost:3000/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ code, language })
    });

    const data = await response.json();

    if (errorBox) errorBox.innerText = data.error || "No error field returned.";
    if (fixedCodeBox) fixedCodeBox.innerText = data.fixedCode || "";
    if (explanationBox) explanationBox.innerText = data.explanation || "No explanation returned.";
    if (statusBadge) statusBadge.innerText = "Done";
  } catch (err) {
    if (errorBox) errorBox.innerText = "Request failed";
    if (fixedCodeBox) fixedCodeBox.innerText = "";
    if (explanationBox) explanationBox.innerText = err.message;
    if (statusBadge) statusBadge.innerText = "Failed";
  } finally {
    if (loadingBar) loadingBar.classList.add("hidden");
  }
}