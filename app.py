from flask import Flask, render_template, request, jsonify
import re
import math
import hashlib
import requests

app = Flask(__name__)

# ==========================================
# Common Password List
# ==========================================

COMMON_PASSWORDS = {
    "123456",
    "12345678",
    "password",
    "password123",
    "qwerty",
    "abc123",
    "admin",
    "welcome",
    "111111",
    "letmein",
    "football",
    "iloveyou",
    "monkey",
    "dragon",
    "sunshine"
}

# ==========================================
# Entropy Calculation
# ==========================================

def calculate_entropy(password):

    charset = 0

    if re.search(r"[a-z]", password):
        charset += 26

    if re.search(r"[A-Z]", password):
        charset += 26

    if re.search(r"\d", password):
        charset += 10

    if re.search(r"[!@#$%^&*()_+\-=\[\]{};':\"\\|,.<>/?]", password):
        charset += 32

    if charset == 0:
        return 0

    entropy = len(password) * math.log2(charset)

    return round(entropy, 2)

# ==========================================
# Crack Time Estimation
# ==========================================

def crack_time(entropy):

    if entropy < 28:
        return "Instantly"

    elif entropy < 36:
        return "Few Minutes"

    elif entropy < 60:
        return "Few Hours"

    elif entropy < 80:
        return "Several Years"

    else:
        return "Centuries"

# ==========================================
# Have I Been Pwned Password Check
# ==========================================

def check_breach(password):

    sha1 = hashlib.sha1(
        password.encode("utf-8")
    ).hexdigest().upper()

    prefix = sha1[:5]
    suffix = sha1[5:]

    url = f"https://api.pwnedpasswords.com/range/{prefix}"

    try:

        response = requests.get(url, timeout=5)

        if response.status_code != 200:

            return {
                "breached": False,
                "count": 0
            }

        hashes = response.text.splitlines()

        for line in hashes:

            hash_suffix, count = line.split(":")

            if hash_suffix == suffix:

                return {
                    "breached": True,
                    "count": int(count)
                }

        return {
            "breached": False,
            "count": 0
        }

    except Exception:

        return {
            "breached": False,
            "count": 0
        }

# ==========================================
# Password Strength Checker
# ==========================================

def check_password(password):

    score = 0

    suggestions = []

    if len(password) >= 8:
        score += 1
    else:
        suggestions.append(
            "Password should contain at least 8 characters."
        )

    if re.search(r"[A-Z]", password):
        score += 1
    else:
        suggestions.append(
            "Add at least one uppercase letter."
        )

    if re.search(r"[a-z]", password):
        score += 1
    else:
        suggestions.append(
            "Add at least one lowercase letter."
        )

    if re.search(r"\d", password):
        score += 1
    else:
        suggestions.append(
            "Add at least one number."
        )

    if re.search(
        r"[!@#$%^&*()_+\-=\[\]{};':\"\\|,.<>/?]",
        password
    ):
        score += 1
    else:
        suggestions.append(
            "Add at least one special character."
        )

    common = password.lower() in COMMON_PASSWORDS

    if common:
        suggestions.append(
            "This is a commonly used password."
        )

    if score <= 2:

        strength = "Weak"
        color = "#ef4444"

    elif score <= 4:

        strength = "Medium"
        color = "#f59e0b"

    else:

        if common:

            strength = "Medium"
            color = "#f59e0b"

        else:

            strength = "Strong"
            color = "#22c55e"

    entropy = calculate_entropy(password)

    breach = check_breach(password)
    return {
        "password": password,
        "score": score,
        "strength": strength,
        "color": color,
        "entropy": entropy,
        "crack_time": crack_time(entropy),
        "common": common,
        "suggestions": suggestions,
        "breached": breach["breached"],
        "breach_count": breach["count"]
    }


# ==========================================
# Home Page
# ==========================================

@app.route("/", methods=["GET", "POST"])
def home():

    data = None

    if request.method == "POST":

        password = request.form.get("password", "")

        if password:

            data = check_password(password)

    return render_template(
        "index.html",
        data=data
    )


# ==========================================
# Live Password Checker API
# ==========================================

@app.route("/check", methods=["POST"])
def check():

    data = request.get_json()

    password = data.get("password", "")

    result = check_password(password)

    return jsonify(result)


# ==========================================
# Run Flask
# ==========================================

if __name__ == "__main__":

    app.run(debug=True)