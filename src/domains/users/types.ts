import type { Auditable, EntityId } from '../shared';
import type { RegistrationStatus } from '../people/registrationStatus';

/**
 * Conta de acesso. Todo usuário é uma pessoa: nome, e-mail, foto, telefone e
 * endereço vêm do cadastro da pessoa (`personId`).
 */
export interface AppUser extends Auditable {
  id: EntityId;
  username: string;
  email?: string | null;
  name: string;
  roles: string[];
  personId: EntityId;
  isActive: boolean;
  mustChangePassword?: boolean;
  /** Conta criada via Google: falta telefone e usuário definitivo. */
  needsProfileCompletion?: boolean;
  approvalStatus?: 'pending' | 'awaiting_approval' | 'approved';
  /** Pendência de cadastro informada pela secretaria (conta aguardando aprovação). */
  signupPendencyMessage?: string | null;
  passwordResetRequested?: boolean;
  pictureUrl?: string | null;
  phone?: string | null;
  birthDate?: string | null;
  cpf?: string | null;
  rg?: string | null;
  postalCode?: string | null;
  street?: string | null;
  addressNumber?: string | null;
  complement?: string | null;
  unit?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  registrationStatus?: RegistrationStatus;
  /** ISO — preenchido pela API após login bem-sucedido. */
  lastLoginAt?: string | null;
  /** ISO — última requisição autenticada (presença no portal). */
  lastSeenAt?: string | null;
}
