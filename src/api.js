import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000", // ajuste para a URL do seu backend
});

export const getReceitas = () => api.get("/receitas");
export const getReceitaById = (id) => api.get(`/receitas/${id}`);
export const getReceitaByNome = (nome) => api.get(`/receitas/nome/${nome}`);
export const criarReceita = (receita) => api.post("/receitas", receita);
export const atualizarReceitaById = (id, receita) =>
  api.put(`/receitas/${id}`, receita);
export const atualizarReceitaByNome = (nome, receita) =>
  api.put(`/receitas/nome/${nome}`, receita);
export const deletarReceitaById = (id) => api.delete(`/receitas/${id}`);
export const deletarReceitaByNome = (nome) =>
  api.delete(`/receitas/nome/${nome}`);

export default api;
