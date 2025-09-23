import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// 🟢 Página inicial / Dashboard (lista todas)
export const Home = async (req, res) => {
  try {
    const queryNome = req.query.nome || "";
    let receitas = [];

    if (queryNome) {
      receitas = await prisma.receita.findMany({
        where: { nome: { contains: queryNome, mode: "insensitive" } },
      });
    } else {
      receitas = await prisma.receita.findMany();
    }

    res.render("app", {
      receitas,
      loading: false,
      error: null,
      queryNome,
    });
  } catch (error) {
    res.render("app", {
      receitas: [],
      loading: false,
      error: error.message,
      queryNome: "",
    });
  }
};

// 🟢 Ver detalhes de uma receita
export const buscarPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const receita = await prisma.receita.findUnique({
      where: { id },
    });

    if (!receita) {
      return res.render("views/ReceitaDetail", {
        receita: null,
        error: "Receita não encontrada",
      });
    }

    res.render("views/ReceitaDetail", { receita, error: null });
  } catch (error) {
    res.render("views/ReceitaDetail", { receita: null, error: error.message });
  }
};

// 🟢 Formulário para criar nova receita
export const criarForm = (req, res) => {
  res.render("views/ReceitaForm", {
    pagina: "form",
    receita: { ingredientes: [], preparo: [] },
    editar: false,
    error: null,
  });
};

// 🟢 POST - criar nova receita
export const criar = async (req, res) => {
  try {
    const tempoPreparo = Number(req.body.tempoPreparo);
    const dificuldade = Number(req.body.dificuldade);

    // 🔹 validações
    if (
      !Number.isInteger(tempoPreparo) ||
      tempoPreparo < 1 ||
      tempoPreparo > 300
    ) {
      throw new Error(
        "O tempo de preparo deve ser um número inteiro entre 1 e 300 minutos."
      );
    }
    if (!Number.isInteger(dificuldade) || dificuldade < 1 || dificuldade > 5) {
      throw new Error("A dificuldade deve ser um número inteiro entre 1 e 5.");
    }

    const data = {
      ...req.body,
      ingredientes: req.body.ingredientes
        ? req.body.ingredientes.split("\n")
        : [],
      preparo: req.body.preparo ? req.body.preparo.split("\n") : [],
      dificuldade,
      tempoPreparo,
    };

    await prisma.receita.create({ data });
    res.redirect("/");
  } catch (error) {
    // 🔹 mensagem mais amigável
    const friendly = /tempo|preparo|dificuldade/i.test(error.message)
      ? error.message
      : "Ocorreu um erro ao salvar a receita. Verifique os campos e tente novamente.";

    res.render("views/ReceitaForm", {
      pagina: "form",
      receita: req.body,
      editar: false,
      error: friendly,
    });
  }
};

// 🟢 Formulário para editar receita
export const editarForm = async (req, res) => {
  try {
    const { id } = req.params;
    const receita = await prisma.receita.findUnique({
      where: { id },
    });

    if (!receita) {
      return res.render("views/ReceitaForm", {
        pagina: "form",
        receita: { ingredientes: [], preparo: [] },
        editar: true,
        error: "Receita não encontrada",
      });
    }

    // 🔹 garantir arrays
    receita.ingredientes = receita.ingredientes || [];
    receita.preparo = receita.preparo || [];

    res.render("views/ReceitaForm", {
      pagina: "form",
      receita,
      editar: true,
      error: null,
    });
  } catch (error) {
    // 🔹 mensagem mais amigável
    const friendly = /tempo|preparo|dificuldade/i.test(error.message)
      ? error.message
      : "Ocorreu um erro ao carregar a receita. Tente novamente.";

    res.render("views/ReceitaForm", {
      pagina: "form",
      receita: { ingredientes: [], preparo: [] },
      editar: true,
      error: friendly,
    });
  }
};

// 🟢 PUT - atualizar receita
export const atualizar = async (req, res) => {
  try {
    const { id } = req.params;

    const tempoPreparo = Number(req.body.tempoPreparo);
    const dificuldade = Number(req.body.dificuldade);

    // validações consistentes e amigáveis
    if (
      !Number.isInteger(tempoPreparo) ||
      tempoPreparo < 1 ||
      tempoPreparo > 300
    ) {
      throw new Error(
        "O tempo de preparo deve ser um número inteiro entre 1 e 300 minutos."
      );
    }
    if (!Number.isInteger(dificuldade) || dificuldade < 1 || dificuldade > 5) {
      throw new Error("A dificuldade deve ser um número inteiro entre 1 e 5.");
    }

    const data = {
      nome: req.body.nome,
      classe: req.body.classe,
      dificuldade,
      tempoPreparo,
      ingredientes: req.body.ingredientes
        ? req.body.ingredientes
            .split("\n")
            .map((i) => i.trim())
            .filter(Boolean)
        : [],
      preparo: req.body.preparo
        ? req.body.preparo
            .split("\n")
            .map((p) => p.trim())
            .filter(Boolean)
        : [],
    };

    await prisma.receita.update({ where: { id }, data });
    res.redirect("/");
  } catch (error) {
    // garantir arrays e manter os valores do form para re-render
    const receita = {
      ...req.body,
      ingredientes: req.body.ingredientes
        ? req.body.ingredientes
            .split("\n")
            .map((i) => i.trim())
            .filter(Boolean)
        : [],
      preparo: req.body.preparo
        ? req.body.preparo
            .split("\n")
            .map((p) => p.trim())
            .filter(Boolean)
        : [],
    };

    // se o erro for genérico/do banco, mostramos uma mensagem amigável
    const friendly = /tempo|preparo|dificuldade/i.test(error.message)
      ? error.message
      : "Ocorreu um erro ao atualizar a receita. Verifique os campos e tente novamente.";

    res.render("views/ReceitaForm", {
      pagina: "form",
      receita,
      editar: true,
      error: friendly,
    });
  }
};

// 🟢 DELETE - excluir receita
export const deletar = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.receita.delete({ where: { id } });
    res.redirect("/");
  } catch (error) {
    const receitas = await prisma.receita.findMany();
    res.render("app", {
      pagina: "lista",
      receitas,
      loading: false,
      error: error.message,
      queryNome: "",
    });
  }
};
