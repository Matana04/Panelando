import { Router } from "express";
import {
  Home,
  buscarPorId,
  criarForm,
  criar,
  editarForm,
  atualizar,
  deletar,
} from "../controller/ControllerReceita.js";

const router = Router();

// Dashboard / Lista
router.get("/", Home);

// Criar nova receita
router.get("/receitas/nova", criarForm);
router.post("/receitas/nova", criar);

// Ver detalhes
router.get("/receitas/:id", buscarPorId);

// Editar receita
router.get("/receitas/:id/editar", editarForm);
router.put("/receitas/:id", atualizar);

// Deletar receita
router.delete("/receitas/:id", deletar);

export default router;
