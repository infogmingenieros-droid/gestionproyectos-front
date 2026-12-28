import type { SessionArea } from "../../../../core/interfaces/auth.interface";
import InvitationAccountForm from "./InvitationAccountForm";
import InvitationAreasForm from "./InvitationAreasForm";
import { useInvitationModal } from "./useInvitationModal";

interface InvitationModalProps {
  areas: SessionArea[];
  onClose: () => void;
  onUpdate: () => void | Promise<void>;
}

export default function InvitationModal({ areas, onClose, onUpdate }: InvitationModalProps) {
  const modal = useInvitationModal({ areas, onClose, onUpdate });

  if (modal.step === 2) {
    return (
      <InvitationAreasForm
        areas={areas}
        selections={modal.selections}
        busy={modal.busy}
        onAreaChange={modal.changeArea}
        onAddArea={modal.addArea}
        onRemoveArea={modal.removeArea}
        onSelectAll={modal.selectAllAreas}
        onClear={modal.clearAreas}
        onClose={onClose}
        onSubmit={modal.submitStepTwo}
      />
    );
  }

  return (
    <InvitationAccountForm
      firstNames={modal.firstNames}
      lastNames={modal.lastNames}
      email={modal.email}
      role={modal.role}
      busy={modal.busy}
      onFirstNamesChange={modal.setFirstNames}
      onLastNamesChange={modal.setLastNames}
      onEmailChange={modal.setEmail}
      onRoleChange={modal.setRole}
      onClose={onClose}
      onSubmit={modal.submitStepOne}
    />
  );
}
