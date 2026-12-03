class Funcionario {
  #nome;
  #idade;
  #cargo;
  #salario;

  constructor({ nome, idade, cargo, salario }) {
    this.atualizar({ nome, idade, cargo, salario });
  }

  atualizar({ nome, idade, cargo, salario }) {
    this.nome = nome;
    this.idade = idade;
    this.cargo = cargo;
    this.salario = salario;
  }

  get nome() {
    return this.#nome;
  }

  set nome(valor) {
    this.#nome = valor;
  }

  get idade() {
    return this.#idade;
  }

  set idade(valor) {
    this.#idade = valor;
  }

  get cargo() {
    return this.#cargo;
  }

  set cargo(valor) {
    this.#cargo = valor;
  }

  get salario() {
    return this.#salario;
  }

  set salario(valor) {
    this.#salario = valor;
  }

  toString() {
    return `${this.nome}, ${this.idade} anos, ${this.cargo}, salário de ${formatoSalario.format(this.salario)}`;
  }

  toJSON() {
    return { nome: this.nome, idade: this.idade, cargo: this.cargo, salario: this.salario };
  }
}

const chaveArmazenamento = "ec02.funcionarios";

const carregarFuncionarios = () => {
  try {
    const dados = JSON.parse(localStorage.getItem(chaveArmazenamento) ?? "[]");
    if (!Array.isArray(dados) || !dados.every((item) =>
      item !== null && typeof item === "object"
      && typeof item.nome === "string" && item.nome.trim().length > 0
      && Number.isInteger(item.idade) && item.idade > 0
      && typeof item.cargo === "string" && item.cargo.trim().length > 0
      && Number.isFinite(item.salario) && item.salario >= 0
    )) {
      throw new Error("Dados de funcionários inválidos.");
    }
    return dados.map((dadosFuncionario) => new Funcionario(dadosFuncionario));
  } catch (erro) {
    alert("Não foi possível carregar os funcionários salvos neste navegador.");
    return [];
  }
};

const salvarFuncionarios = (dados) => {
  try {
    localStorage.setItem(chaveArmazenamento, JSON.stringify(dados));
    return true;
  } catch (erro) {
    alert("Não foi possível salvar os funcionários. Verifique o armazenamento do navegador e tente novamente.");
    return false;
  }
};

const funcionarios = carregarFuncionarios();
let funcionarioEmEdicao = null;
const formulario = document.querySelector("#form-funcionario");
const { nome, idade, cargo, salario } = formulario.elements;
const tituloCadastro = document.querySelector("#titulo-cadastro");
const botaoSalvar = document.querySelector("#salvar");
const botaoCancelar = document.querySelector("#cancelar-edicao");
const listaFuncionarios = document.querySelector("#lista-funcionarios");
const listaSalariosAcima = document.querySelector("#salarios-acima");
const mediaSalarial = document.querySelector("#media-salarial");
const listaCargosUnicos = document.querySelector("#cargos-unicos");
const listaNomesMaiusculos = document.querySelector("#nomes-maiusculos");
const formatoSalario = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const editarFuncionario = (funcionario) => {
  funcionarioEmEdicao = funcionario;
  nome.value = funcionario.nome;
  idade.valueAsNumber = funcionario.idade;
  cargo.value = funcionario.cargo;
  salario.valueAsNumber = funcionario.salario;
  tituloCadastro.textContent = "Editar funcionário";
  botaoSalvar.textContent = "Salvar alterações";
  botaoCancelar.hidden = false;
  nome.focus();
};

const limparFormulario = () => {
  funcionarioEmEdicao = null;
  formulario.reset();
  tituloCadastro.textContent = "Cadastrar funcionário";
  botaoSalvar.textContent = "Cadastrar";
  botaoCancelar.hidden = true;
  nome.focus();
};

const excluirFuncionario = (funcionario) => {
  const indice = funcionarios.findIndex((item) => item === funcionario);
  if (indice === -1) {
    return;
  }

  const restantes = funcionarios.filter((item) => item !== funcionario);
  if (!salvarFuncionarios(restantes)) {
    return;
  }
  funcionarios.splice(indice, 1);

  if (funcionarioEmEdicao === funcionario) {
    limparFormulario();
  }

  renderizarFuncionarios();
  renderizarRelatorios();
};

const renderizarFuncionarios = () => {
  listaFuncionarios.replaceChildren();

  for (const funcionario of funcionarios) {
    const linha = listaFuncionarios.insertRow();
    const dados = [
      funcionario.nome,
      funcionario.idade,
      funcionario.cargo,
      formatoSalario.format(funcionario.salario),
    ];

    for (const dado of dados) {
      linha.insertCell().textContent = dado;
    }

    const botaoEditar = document.createElement("button");
    botaoEditar.type = "button";
    botaoEditar.className = "btn btn-sm btn-outline-primary";
    botaoEditar.textContent = "Editar";
    botaoEditar.onclick = () => editarFuncionario(funcionario);

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.className = "btn btn-sm btn-outline-danger";
    botaoExcluir.textContent = "Excluir";
    botaoExcluir.onclick = () => excluirFuncionario(funcionario);

    linha.insertCell().append(botaoEditar, " ", botaoExcluir);
  }
};

const renderizarLista = (lista, textos, mensagemVazia) => {
  const itens = textos.length > 0 ? textos : [mensagemVazia];
  lista.replaceChildren(...itens.map((texto) => {
    const item = document.createElement("li");
    item.textContent = texto;
    return item;
  }));
};

const renderizarRelatorios = () => {
  const salariosAcima = funcionarios
    .filter((funcionario) => funcionario.salario > 5000)
    .map((funcionario) => funcionario.toString());
  const totalSalarios = funcionarios.reduce((total, funcionario) => total + funcionario.salario, 0);
  const cargosUnicos = [...new Set(funcionarios.map((funcionario) => funcionario.cargo))];
  const nomesMaiusculos = funcionarios.map((funcionario) => funcionario.nome.toLocaleUpperCase("pt-BR"));
  const mensagemVazia = "Nenhum funcionário cadastrado.";

  mediaSalarial.textContent = funcionarios.length > 0
    ? formatoSalario.format(totalSalarios / funcionarios.length)
    : mensagemVazia;
  renderizarLista(listaSalariosAcima, salariosAcima, "Nenhum funcionário com salário acima de R$ 5.000.");
  renderizarLista(listaCargosUnicos, cargosUnicos, mensagemVazia);
  renderizarLista(listaNomesMaiusculos, nomesMaiusculos, mensagemVazia);
};

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  nome.value = nome.value.trim();
  cargo.value = cargo.value.trim();
  if (!formulario.reportValidity()) {
    return;
  }

  const dados = {
    nome: nome.value,
    idade: idade.valueAsNumber,
    cargo: cargo.value,
    salario: salario.valueAsNumber,
  };

  const novoFuncionario = new Funcionario(dados);
  const atualizados = funcionarioEmEdicao
    ? funcionarios.map((item) => item === funcionarioEmEdicao ? novoFuncionario : item)
    : [...funcionarios, novoFuncionario];
  if (!salvarFuncionarios(atualizados)) {
    return;
  }

  if (funcionarioEmEdicao) {
    funcionarioEmEdicao.atualizar(dados);
  } else {
    funcionarios.push(novoFuncionario);
  }

  renderizarFuncionarios();
  renderizarRelatorios();
  limparFormulario();
});

// A função anônima function () { limparFormulario(); } equivale a esta arrow function.
botaoCancelar.onclick = () => limparFormulario();

renderizarFuncionarios();
renderizarRelatorios();
