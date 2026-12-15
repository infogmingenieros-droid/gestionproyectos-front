import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { errorText } from "../../../core/api/httpClient";
import { requestRecovery } from "../../../core/services/authService";
import { useToast } from "../../../hooks/useToast";

export function useRecovery() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await requestRecovery(email);
      addToast({
        icon: "success",
        title: "Enlace enviado",
        message: result.detail,
      });
      navigate("/", { replace: true });
    } catch (failure) {
      addToast({
        icon: "error",
        title: "No se pudo enviar",
        message: errorText(failure),
      });
    } finally {
      setBusy(false);
    }
  }

  return { email, setEmail, busy, submit };
}
