const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const toSignup = document.getElementById("toSignup");
const toLogin = document.getElementById("toLogin");

toSignup.addEventListener("click", () => {
    loginForm.classList.add("fade-out");
    setTimeout(() => {
        loginForm.classList.remove("active", "fade-out");
        signupForm.classList.add("active", "fade-in");
    }, 600);
    setTimeout(() => signupForm.classList.remove("fade-in"), 1200);
});

toLogin.addEventListener("click", () => {
    signupForm.classList.add("fade-out");
    setTimeout(() => {
        signupForm.classList.remove("active", "fade-out");
        loginForm.classList.add("active", "fade-in");
    }, 600);
    setTimeout(() => loginForm.classList.remove("fade-in"), 1200);
});

document.getElementById('emailCheckBtn').addEventListener('click', () => {
    const email = document.querySelector('input[name=email]').value.trim();
    const emailMsg = document.getElementById("emailMessage");

    if (!email) {
        emailMsg.textContent = "이메일을 입력해주세요.";
        emailMsg.className = "email-message show error";
    }

    fetch(`/shop-mall/login/EmailCheck?email=${encodeURIComponent(email)}`)
        .then(res => res.json())
        .then(data => {
            if (data.exists) {
                emailMsg.textContent = "이미 사용중인 이메일입니다.";
                emailMsg.className = "email-message show error";
            } else {
                emailMsg.textContent = "사용 가능한 이메일입니다.";
                emailMsg.className = "email-message show success";
            }
        })
        .catch(() => {
            emailMsg.textContent = "서버 오류가 발생했습니다.";
            emailMsg.className = "email-message show error";
        });
});