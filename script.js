// Se o usuário já estiver logado, redireciona direto para o dashboard
if (localStorage.getItem("usuarioLogado")) {
    window.location.href = "dashboard.html";
}

const formLogin = document.getElementById("formLogin");
const mensagemErro = document.getElementById("mensagemErro");

formLogin.addEventListener("submit", function (event) {
    event.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const senha = document.getElementById("senha").value.trim();

    if (usuario === "admin" && senha === "1234") {
        localStorage.setItem("usuarioLogado", usuario);
        window.location.href = "dashboard.html";
    } else {
        mensagemErro.textContent = "Usuário ou senha inválidos. Tente 'admin' e '1234'.";
    }
});