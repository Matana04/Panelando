import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import RouterReceita from "./router/RouterReceita.js";
import methodOverride from "method-override";
import path from "path";
import { fileURLToPath } from "url";

// Corrige __dirname no ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const prisma = new PrismaClient();

// Middlewares
app.use(cors());
app.use(express.json()); // JSON
app.use(express.urlencoded({ extended: true })); // Forms HTML
app.use(methodOverride("_method")); // PUT/DELETE via forms

// Servir arquivos estáticos (src/img ficará acessível em /img/...)
app.use("/img", express.static(path.join(__dirname, "src", "img")));
app.use("/css", express.static(path.join(__dirname, "src", "css")));

// Configuração do EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src")); // pasta onde ficam os .ejs

// Rotas principais
app.use("/", RouterReceita);

// Inicializa o servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
