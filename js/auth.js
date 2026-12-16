// Demo authentication (browser only, not secure for real use)
const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
const field = (name, label, type = "text", extra = "") => `<label>${label}<input name="${name}" type="${type}" required ${extra}></label>`;

function authPage(signup) {
  const next = /^[a-z-]+\.html$/.test(params.get("next")) ? params.get("next") : "index.html";
  $("#main").innerHTML = `<form class="panel auth" id="auth" novalidate><h1>${signup ? "Create your account" : "Log in"}</h1>
  ${signup ? field("name", "Full name") : ""}${field("email", "Email", "email")}${field("password", "Password (6+ characters)", "password")}${signup ? field("confirm", "Confirm password", "password") : ""}
  <p class="error" role="alert"></p><button class="btn">${signup ? "Create account" : "Log in"}</button>
  <a href="${signup ? "login" : "signup"}.html?next=${next}">${signup ? "Already registered? Log in" : "New here? Create an account"}</a></form>`;
  $("#auth").onsubmit = async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target)), users = store.get("users");
    const email = d.email.trim().toLowerCase();
    const fail = m => $(".error").textContent = m;
    if (signup && d.name.trim().length < 2) return fail("Enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail("Enter a valid email address.");
    if (d.password.length < 6) return fail("Password needs at least 6 characters.");
    const password = await hash(d.password);
    let user = users.find(u => u.email === email);
    if (signup) {
      if (d.password !== d.confirm) return fail("Passwords do not match.");
      if (user) return fail("This email is already registered. Log in instead.");
      user = { name: d.name.trim(), email, password };
      store.set("users", [...users, user]);
    } else if (!user || user.password !== password) return fail("Email or password is incorrect.");
    store.set("user", { name: user.name, email });
    location.href = next;
  };
}
PAGES.login = () => authPage(false);
PAGES.signup = () => authPage(true);
