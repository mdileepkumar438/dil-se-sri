const countdown = document.querySelector(".countdown");
const fields = countdown.querySelectorAll(".clock b");
const ceremony = Date.parse(document.querySelector("#wedding time").dateTime);

function updateCountdown() {
  const remaining = Math.ceil((ceremony - Date.now()) / 1000);
  if (remaining <= 0) {
    countdown.querySelector(".clock").hidden = true;
    document.querySelector("#countdown-label").textContent = "Thank you for your blessings";
    return;
  }

  const values = [
    Math.floor(remaining / 86400),
    Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60,
    remaining % 60
  ];
  values.forEach((value, index) => {
    fields[index].textContent = String(value).padStart(2, "0");
  });
  window.setTimeout(updateCountdown, 1000);
}

if (Number.isFinite(ceremony)) {
  updateCountdown();
  countdown.hidden = false;
}
