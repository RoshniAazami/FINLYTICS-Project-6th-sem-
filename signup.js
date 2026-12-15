const signupForm = document.getElementById("signupForm");
const message = document.getElementById("message");

signupForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!name || !email || !password) {
    message.textContent = "Please fill in all fields.";
    return;
  }

  if (password.length < 6) {
    message.textContent = "Password must be at least 6 characters.";
    return;
  }

  try {
    message.textContent = "Creating your account...";

    const data = await api("/signup", { name, email, password });

    message.textContent = data.message || "Account created successfully!";
    message.style.color = "green";
    signupForm.reset();

    setTimeout(function () {
      window.location.href = "login.html";
    }, 1500);
  } catch (error) {
    message.textContent = error.message || "Unable to connect to the server.";
    message.style.color = "red";
  }
});
