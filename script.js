const button = document.getElementById("demoButton");
const output = document.getElementById("demoOutput");

button.addEventListener("click", () => {
  output.innerHTML = "<b>Queue activity:</b><br>1. EV927 was charging on Port P1.<br>2. EV928 was charging on Port P2.<br>3. EV1733 arrived while both ports were busy and joined the queue.<br>4. EV927 completed its session. EV1733 waited 10.85 minutes in total, then started charging on Port P1.";
  button.textContent = "Queue activity shown ✓";
});
