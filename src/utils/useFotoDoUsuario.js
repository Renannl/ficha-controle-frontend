import { useEffect, useState } from "react";
import { fotoDoUsuario, fotoEmCache } from "./fotoPerfil";

export function useFotoDoUsuario(username) {
  const [foto, setFoto] = useState(() => fotoEmCache(username));

  useEffect(() => {
    let vivo = true;
    setFoto(fotoEmCache(username));
    if (!username) return undefined;
    let token = null;
    try {
      token = localStorage.getItem("token");
    } catch {
    }
    fotoDoUsuario(username, token).then((f) => {
      if (vivo) setFoto(f);
    });
    return () => {
      vivo = false;
    };
  }, [username]);

  return foto;
}
