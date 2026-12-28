import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, errorText } from "../../../../core/api/httpClient";
import { createInvitation, resendInvitation } from "../../../../core/services/authService";
import { updateWorker } from "../../../../core/services/workerService";
import type { SessionArea } from "../../../../core/interfaces/auth.interface";
import { useToast } from "../../../../hooks/useToast";

interface AreaSelection {
  key: number;
  value: string;
}

interface UseInvitationModalArgs {
  areas: SessionArea[];
  onClose: () => void;
  onUpdate: () => void | Promise<void>;
}

export function useInvitationModal({ areas, onClose, onUpdate }: UseInvitationModalArgs) {
  const { addToast } = useToast();
  const nextKey = useRef(1);
  const [step, setStep] = useState<1 | 2>(1);
  const [accountId, setAccountId] = useState<number | null>(null);
  const [firstNames, setFirstNames] = useState("");
  const [lastNames, setLastNames] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("TRABAJADOR");
  const [selections, setSelections] = useState<AreaSelection[]>([{ key: 0, value: "" }]);
  const [busy, setBusy] = useState(false);

  const isAdmin = role === "ADMINISTRADOR";
  const selectedIds = selections.map((item) => item.value).filter(Boolean);

  function changeArea(key: number, value: string) {
    setSelections((current) => current.map((item) => (item.key === key ? { ...item, value } : item)));
  }

  function addArea() {
    const key = nextKey.current++;
    setSelections((current) => [...current, { key, value: "" }]);
  }

  function removeArea(key: number) {
    setSelections((current) => current.filter((item) => item.key !== key));
  }

  function selectAllAreas() {
    setSelections(areas.map((area, index) => ({ key: index, value: String(area.id) })));
    nextKey.current = areas.length;
  }

  function clearAreas() {
    setSelections([{ key: nextKey.current++, value: "" }]);
  }

  async function submitStepOne(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await createInvitation({
        first_names: firstNames,
        last_names: lastNames,
        email,
        role,
        area_ids: [],
      });
      if (isAdmin) {
        addToast({ icon: "success", title: "Invitaci\u00f3n enviada", message: result.detail });
        onClose();
        return;
      }
      if (!result.account_id) {
        addToast({ icon: "error", title: "No se pudo continuar", message: "No se recibi\u00f3 el identificador de la cuenta." });
        return;
      }
      setAccountId(result.account_id);
      setStep(2);
    } catch (failure) {
      const accountExists =
        failure instanceof ApiError && failure.status === 503 && Boolean(failure.payload?.account_id);
      if (accountExists && !isAdmin) {
        setAccountId(Number(failure.payload?.account_id));
        setStep(2);
      } else {
        addToast({ icon: "error", title: "No se pudo registrar", message: errorText(failure) });
      }
    } finally {
      await onUpdate();
      setBusy(false);
    }
  }

  async function submitStepTwo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accountId) return;
    if (selectedIds.length === 0) {
      addToast({ icon: "alert", title: "Falta \u00e1rea", message: "Selecciona al menos un \u00e1rea para el trabajador." });
      return;
    }
    setBusy(true);
    try {
      await updateWorker(accountId, { area_ids: selectedIds.map((value) => Number(value)) });
      const result = await resendInvitation(accountId);
      addToast({ icon: "success", title: "Invitaci\u00f3n enviada", message: result.detail });
      onClose();
    } catch (failure) {
      addToast({ icon: "error", title: "No se pudo completar el registro", message: errorText(failure) });
    } finally {
      await onUpdate();
      setBusy(false);
    }
  }

  return {
    step,
    firstNames,
    lastNames,
    email,
    role,
    selections,
    busy,
    setFirstNames,
    setLastNames,
    setEmail,
    setRole,
    changeArea,
    addArea,
    removeArea,
    selectAllAreas,
    clearAreas,
    submitStepOne,
    submitStepTwo,
  };
}
