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
    const field = fields[index];
    const digits = String(value).padStart(2, "0");
    if (digits === field.textContent) return;
    if (field.children.length !== digits.length) {
      field.replaceChildren(...Array.from(digits, value => {
        const digit = document.createElement("i");
        digit.textContent = value;
        return digit;
      }));
      return;
    }
    [...field.children].forEach((digit, pos) => {
      if (digit.textContent === digits[pos]) return;
      digit.textContent = digits[pos];
      if (!document.hidden && !document.documentElement.matches(".welcome-open") && window.InvitationMotion?.enabled) {
        digit.animate?.([{ transform: "perspective(180px) rotateX(-58deg)", opacity: .6 },
          { transform: "perspective(180px) rotateX(0)", opacity: 1 }], { duration: 210 });
      }
    });
  });
  window.setTimeout(updateCountdown, 1000);
}

if (Number.isFinite(ceremony)) {
  updateCountdown();
  countdown.hidden = false;
}
