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

/*
// 🟢 POST - criar nova receita
export const criar = async (req, res) => {
  try {
    // Garantir que req.body existe
    if (!req.body) {
      throw new Error("Dados da receita não enviados.");
    }

    // Extrair dados do body
    const { nome, classe, dificuldade, tempoPreparo, ingredientes, preparo } =
      req.body;

    // Validar nome (obrigatório)
    if (!nome || nome.trim() === "") {
      throw new Error("O nome da receita é obrigatório.");
    }

    // Converter arrays de string (textarea)
    const arrayIngredientes = ingredientes
      ? ingredientes
          .split("\n")
          .map((i) => i.trim())
          .filter(Boolean)
      : [];

    const arrayPreparo = preparo
      ? preparo
          .split("\n")
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

    // Montar objeto de dados para Prisma
    const data = {
      nome: nome.trim(),
      classe: classe?.trim() || null,
      dificuldade: dificuldade ? Number(dificuldade) : null,
      tempoPreparo: tempoPreparo ? Number(tempoPreparo) : null,
      ingredientes: arrayIngredientes,
      preparo: arrayPreparo,
    };

    console.log("Dados recebidos para criar receita:", data); // Debug

    // Criar no banco
    const novaReceita = await prisma.receita.create({ data });

    console.log("Receita criada com sucesso:", novaReceita);

    // Redirecionar para dashboard
    res.redirect("/");
  } catch (error) {
    console.error("Erro ao criar receita:", error.message);

    // Renderizar o form com os dados que o usuário enviou
    res.render("views/ReceitaForm", {
      pagina: "form",
      receita: req.body,
      editar: false,
      error: error.message,
    });
  }
};
// 🟢 Formulário para editar receita
export const editarForm = async (req, res) => {
  try {
    const { id } = req.params;
    const receita = await prisma.receita.findUnique({
      where: { id: Number(id) },
    });

    if (!receita) {
      return res.render("views/ReceitaForm", {
        pagina: "form",
        receita: { ingredientes: [], preparo: [] },
        editar: true,
        error: "Receita não encontrada",
      });
    }

    res.render("views/ReceitaForm", {
      pagina: "form",
      receita,
      editar: true,
      error: null,
    });
  } catch (error) {
    res.render("views/ReceitaForm", {
      pagina: "form",
      receita: { ingredientes: [], preparo: [] },
      editar: true,
      error: error.message,
    });
  }
};

// 🟢 PUT - atualizar receita
export const atualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const data = {
      nome: req.body.nome,
      classe: req.body.classe,
      dificuldade: Number(req.body.dificuldade),
      tempoPreparo: Number(req.body.tempoPreparo),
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

    await prisma.receita.update({ where: { id: Number(id) }, data });
    res.redirect("/");
  } catch (error) {
    res.render("views/ReceitaForm", {
      pagina: "form",
      receita: req.body,
      editar: true,
      error: error.message,
    });
  }
};
*/

// 🟢 POST - criar nova receita
export const criar = async (req, res) => {
  try {
    const data = {
      ...req.body,
      ingredientes: req.body.ingredientes
        ? req.body.ingredientes.split("\n")
        : [],
      preparo: req.body.preparo ? req.body.preparo.split("\n") : [],
      dificuldade: Number(req.body.dificuldade),
      tempoPreparo: Number(req.body.tempoPreparo),
    };

    await prisma.receita.create({ data });
    res.redirect("/");
  } catch (error) {
    res.render("views/ReceitaForm", {
      pagina: "form",
      receita: req.body,
      editar: false,
      error: error.message,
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

    // 🔹 garantir arrays (já devem vir como array do Prisma, mas só por segurança)
    receita.ingredientes = receita.ingredientes || [];
    receita.preparo = receita.preparo || [];

    res.render("views/ReceitaForm", {
      pagina: "form",
      receita,
      editar: true,
      error: null,
    });
  } catch (error) {
    res.render("views/ReceitaForm", {
      pagina: "form",
      receita: { ingredientes: [], preparo: [] },
      editar: true,
      error: error.message,
    });
  }
};

// 🟢 PUT - atualizar receita
export const atualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const data = {
      nome: req.body.nome,
      classe: req.body.classe,
      dificuldade: Number(req.body.dificuldade),
      tempoPreparo: Number(req.body.tempoPreparo),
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
    // 🔹 corrigido: garantir arrays mesmo no erro
    const receita = {
      ...req.body,
      ingredientes: req.body.ingredientes
        ? req.body.ingredientes.split("\n")
        : [],
      preparo: req.body.preparo ? req.body.preparo.split("\n") : [],
    };

    res.render("views/ReceitaForm", {
      pagina: "form",
      receita,
      editar: true,
      error: error.message,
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
