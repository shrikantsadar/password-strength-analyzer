// =============================
// Password Strength Analyzer
// =============================

const passwordInput = document.getElementById("password");
const progressBar = document.getElementById("progressBar");
const strengthText = document.getElementById("strengthText");
const scoreText = document.getElementById("score");
const entropyText = document.getElementById("entropy");
const crackTimeText = document.getElementById("crackTime");
const suggestionsList = document.getElementById("suggestions");

const commonWarning = document.getElementById("commonWarning");
const breachWarning = document.getElementById("breachWarning");

const toggleBtn = document.getElementById("toggleBtn");
const copyBtn = document.getElementById("copyBtn");
const generateBtn = document.getElementById("generateBtn");


// =============================
// Live Password Check
// =============================

passwordInput.addEventListener("input", function () {

    const password = passwordInput.value;

    if (password === "") {

        strengthText.innerText = "Waiting for Password...";
        strengthText.style.color = "white";

        scoreText.innerText = "0 / 5";
        entropyText.innerText = "0 bits";
        crackTimeText.innerText = "-";

        progressBar.style.width = "0%";

        suggestionsList.innerHTML =
            "<li>Enter a password to begin analysis.</li>";

        commonWarning.style.display = "none";
        breachWarning.style.display = "none";

        return;
    }

    fetch("/check", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            password: password
        })

    })

    .then(response => response.json())

    .then(data => {

        console.log(data);

        strengthText.innerText = data.strength;
        strengthText.style.color = data.color;

        scoreText.innerText = data.score + " / 5";

        entropyText.innerText = data.entropy + " bits";

        crackTimeText.innerText = data.crack_time;

        progressBar.style.width = (data.score * 20) + "%";
        progressBar.style.background = data.color;

        suggestionsList.innerHTML = "";

        if (data.suggestions.length === 0) {

            suggestionsList.innerHTML =
                "<li>Excellent Password!</li>";

        } else {

            data.suggestions.forEach(function (item) {

                const li = document.createElement("li");

                li.innerText = item;

                suggestionsList.appendChild(li);

            });

        }

        // =============================
        // Common Password Warning
        // =============================

        if (data.common) {

            commonWarning.style.display = "block";

            commonWarning.style.background = "#7f1d1d";

            commonWarning.innerHTML =
                "⚠ Common Password Detected";

        } else {

            commonWarning.style.display = "none";

        }

        // =============================
        // Password Breach Warning
        // =============================

        if (data.breached) {

            breachWarning.style.display = "block";

            breachWarning.style.background = "#7f1d1d";

            breachWarning.innerHTML =
                "⚠ This password has appeared <b>" +
                data.breach_count.toLocaleString() +
                "</b> times in known data breaches.";

        } else {

            breachWarning.style.display = "block";

            breachWarning.style.background = "#14532d";

            breachWarning.innerHTML =
                "✅ This password was not found in known data breaches.";

        }

    })

    .catch(error => {

        console.error(error);

    });

});


// =============================
// Show / Hide Password
// =============================

toggleBtn.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        toggleBtn.innerHTML = "🙈";

    } else {

        passwordInput.type = "password";
        toggleBtn.innerHTML = "👁";

    }

});


// =============================
// Copy Password
// =============================

copyBtn.addEventListener("click", function () {

    if (passwordInput.value === "") {

        alert("Enter or Generate Password First");

        return;

    }

    navigator.clipboard.writeText(passwordInput.value);

    copyBtn.innerHTML = "✅ Copied";

    setTimeout(function () {

        copyBtn.innerHTML = "📋 Copy";

    }, 1500);

});


// =============================
// Password Generator
// =============================

const uppercase = document.getElementById("uppercase");
const lowercase = document.getElementById("lowercase");
const numbers = document.getElementById("numbers");
const symbols = document.getElementById("symbols");

const lengthSlider = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");

lengthSlider.addEventListener("input", function () {

    lengthValue.textContent = this.value;

});

generateBtn.addEventListener("click", function () {

    const upperChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowerChars = "abcdefghijklmnopqrstuvwxyz";
    const numberChars = "0123456789";
    const symbolChars = "!@#$%^&*()_+-=[]{}<>?";

    let availableChars = "";
    let password = "";

    if (uppercase.checked) {

        availableChars += upperChars;
        password += upperChars[Math.floor(Math.random() * upperChars.length)];

    }

    if (lowercase.checked) {

        availableChars += lowerChars;
        password += lowerChars[Math.floor(Math.random() * lowerChars.length)];

    }

    if (numbers.checked) {

        availableChars += numberChars;
        password += numberChars[Math.floor(Math.random() * numberChars.length)];

    }

    if (symbols.checked) {

        availableChars += symbolChars;
        password += symbolChars[Math.floor(Math.random() * symbolChars.length)];

    }

    if (availableChars === "") {

        alert("Please select at least one character type.");

        return;

    }

    while (password.length < Number(lengthSlider.value)) {

        password += availableChars[
            Math.floor(Math.random() * availableChars.length)
        ];

    }

    password = password
        .split("")
        .sort(() => Math.random() - 0.5)
        .join("");

    passwordInput.value = password;

    passwordInput.dispatchEvent(new Event("input"));

});