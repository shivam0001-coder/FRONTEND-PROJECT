// ==============================
// LOGIN FUNCTION
// ==============================

function loginUser(event) {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (email === "" || password === "") {
        alert("Please enter email and password");
        return;
    }

    localStorage.setItem("userEmail", email);

    alert("Login Successful!");

    window.location.href = "home.html";
}


// ==============================
// SIGNUP FUNCTION
// ==============================

function signupUser() {

    const email = prompt("Enter your email:");

    if (!email) {
        return;
    }

    const password = prompt("Create your password:");

    if (!password) {
        return;
    }

    localStorage.setItem("userEmail", email);

    alert("Account created successfully!");

    window.location.href = "home.html";
}


// ==============================
// LOGOUT FUNCTION
// ==============================

function logoutUser() {

    localStorage.removeItem("userEmail");

    alert("Logged out successfully!");

    window.location.href = "login.html";
}