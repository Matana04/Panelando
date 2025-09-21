import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import RouterReceita from "./router/RouterReceita.js"; // suas rotas
import methodOverride from "method-override";

const app = express();
const prisma = new PrismaClient();

// Middlewares
app.use(cors());
app.use(express.json()); // para JSON (Postman, fetch, axios)
app.use(express.urlencoded({ extended: true })); // para forms HTML
app.use(methodOverride("_method")); // para PUT/DELETE via forms
app.use(express.static("src"));

// Configuração do EJS
app.set("view engine", "ejs");
app.set("views", "src"); // pasta onde ficam os .ejs

// Rotas principais
app.use("/", RouterReceita);
// assim suas rotas ficam acessíveis em http://localhost:3000/receitas

// Inicializa o servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
