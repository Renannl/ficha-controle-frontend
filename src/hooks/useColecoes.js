import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export function useColecoes(ativo = true) {
  const { authFetch } = useAuth();
  const [colecoes, setColecoes] = useState([]);

  useEffect(() => {
    if (ativo) carregar();
    else setColecoes([]);
  }, [ativo]);

  async function carregar() {
    try {
      const response = await authFetch(`${API_URL}/colecoes`);
      if (!response) return;

      if (!response.ok) {
        const text = await response.text();
        console.error("Resposta bruta:", text);
        return;
      }

      const data = await response.json();
      setColecoes(data || []);
    } catch (error) {
      console.error(error);
    }
  }

  async function criarColecao(payload) {
    try {
      const response = await authFetch(`${API_URL}/colecoes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response) {
        throw new Error("Sessão expirada ou sem resposta do servidor");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao criar coleção");
      }

      setColecoes((prev) => [data, ...prev]);
      return data;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async function deletarColecao(id) {
    try {
      const response = await authFetch(`${API_URL}/colecoes/${id}`, {
        method: "DELETE",
      });

      if (!response) {
        throw new Error("Sessão expirada ou sem resposta do servidor");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao excluir coleção");
      }

      setColecoes((prev) => prev.filter((c) => c.id !== id));
      return data;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async function renomearColecao(id, cliente) {
    const response = await authFetch(`${API_URL}/colecoes/${id}/titulo`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cliente }),
    });

    if (!response) {
      throw new Error("Sessão expirada ou sem resposta do servidor");
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || "Erro ao alterar o título");
    }

    setColecoes((prev) =>
      prev.map((c) =>
        String(c.id) === String(id) ? { ...c, ...data.colecao } : c,
      ),
    );
    return data;
  }

  return {
    colecoes,
    renomearColecao,
    criarColecao,
    deletarColecao,
    recarregarColecoes: carregar,
  };
}
