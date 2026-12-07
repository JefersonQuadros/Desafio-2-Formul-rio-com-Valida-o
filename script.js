const form = document.getElementById("formulario");
const campos = {
  nome: document.getElementById("nome"),
  nascimento: document.getElementById("nascimento"),
  cpf: document.getElementById("cpf"),
  sexo: document.getElementById("sexo"),
  email: document.getElementById("email"),
  telefone: document.getElementById("telefone"),
  termos: document.getElementById("termos"),
};

/* ---------- Máscaras ---------- */
campos.nascimento.addEventListener("input", (e) => {
  let d = e.target.value.replace(/\D/g, "").slice(0, 8);
  d = d.replace(/(\d{2})(\d)/, "$1/$2");
  d = d.replace(/(\d{2})(\d)/, "$1/$2");
  e.target.value = d;
});

campos.cpf.addEventListener("input", (e) => {
  let d = e.target.value.replace(/\D/g, "").slice(0, 11);
  d = d.replace(/(\d{3})(\d)/, "$1.$2");
  d = d.replace(/(\d{3})(\d)/, "$1.$2");
  d = d.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  e.target.value = d;
});

campos.telefone.addEventListener("input", (e) => {
  const v = e.target.value;
  // se tiver letras, não formata: a validação mostra o erro
  if (/[a-zA-Z]/.test(v)) return;
  let d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length > 10) d = d.replace(/^(\d{2})(\d{5})(\d{4}).*/, "($1) $2-$3");
  else if (d.length > 6) d = d.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, "($1) $2-$3");
  else if (d.length > 2) d = d.replace(/^(\d{2})(\d*)/, "($1) $2");
  else if (d.length > 0) d = d.replace(/^(\d*)/, "($1");
  e.target.value = d;
});

/* ---------- Validações (retornam a mensagem de erro, ou "" se ok) ---------- */
function validarNome(valor) {
  return valor.trim().length < 3 ? "Insira seu nome completo" : "";
}

function validarNascimento(valor) {
  const msg = "Insira uma data de nascimento válida";
  const m = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return msg;

  const dia = Number(m[1]);
  const mes = Number(m[2]);
  const ano = Number(m[3]);
  const data = new Date(ano, mes - 1, dia);

  // se a data "rolou" (ex.: 31/02 vira 03/03), ela não existe
  const existe =
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia;
  if (!existe || ano < 1900) return msg;

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  if (data > hoje) return "A data de nascimento não pode estar no futuro";
  return "";
}

function validarCPF(valor) {
  const msg = "Insira um CPF válido";
  const cpf = valor.replace(/\D/g, "");
  if (cpf.length !== 11) return msg;
  if (/^(\d)\1{10}$/.test(cpf)) return msg; // 111.111.111-11 etc.

  const calcularDigito = (base) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) {
      soma += Number(base[i]) * (base.length + 1 - i);
    }
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  const d1 = calcularDigito(cpf.slice(0, 9));
  const d2 = calcularDigito(cpf.slice(0, 10));
  if (d1 !== Number(cpf[9]) || d2 !== Number(cpf[10])) return msg;
  return "";
}

function validarSexo(valor) {
  return valor === "" ? "Selecione uma opção" : "";
}

function validarEmail(valor) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return regex.test(valor.trim()) ? "" : "Insira um e-mail válido";
}

function validarTelefone(valor) {
  const msg = "Insira um número de telefone válido";
  if (/[a-zA-Z]/.test(valor)) return msg;
  const digitos = valor.replace(/\D/g, "");
  if (digitos.length !== 10 && digitos.length !== 11) return msg;
  if (Number(digitos.slice(0, 2)) < 11) return msg; // DDD inválido
  return "";
}

function validarTermos(marcado) {
  return marcado ? "" : "É necessário aceitar os termos para continuar";
}

const validadores = {
  nome: () => validarNome(campos.nome.value),
  nascimento: () => validarNascimento(campos.nascimento.value),
  cpf: () => validarCPF(campos.cpf.value),
  sexo: () => validarSexo(campos.sexo.value),
  email: () => validarEmail(campos.email.value),
  telefone: () => validarTelefone(campos.telefone.value),
  termos: () => validarTermos(campos.termos.checked),
};

/* ---------- Exibição dos erros ---------- */
function mostrarErro(nome, mensagem) {
  document.getElementById("erro-" + nome).textContent = mensagem;
  campos[nome].classList.toggle("invalido", mensagem !== "");
}

function validarCampo(nome) {
  const mensagem = validadores[nome]();
  mostrarErro(nome, mensagem);
  return mensagem === "";
}

// valida ao sair do campo e atualiza enquanto a pessoa corrige
Object.keys(campos).forEach((nome) => {
  const evento = nome === "sexo" || nome === "termos" ? "change" : "blur";
  campos[nome].addEventListener(evento, () => validarCampo(nome));
  campos[nome].addEventListener("input", () => {
    if (campos[nome].classList.contains("invalido")) validarCampo(nome);
  });
});

/* ---------- Envio e cancelamento ---------- */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const resultados = Object.keys(campos).map(validarCampo);

  if (resultados.every(Boolean)) {
    alert("Inscrição realizada com sucesso!");
    form.reset();
  } else {
    const primeiroInvalido = form.querySelector(".invalido");
    if (primeiroInvalido) primeiroInvalido.focus();
  }
});

document.getElementById("btn-cancelar").addEventListener("click", () => {
  form.reset();
  Object.keys(campos).forEach((nome) => mostrarErro(nome, ""));
});
