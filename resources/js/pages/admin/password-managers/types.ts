export type CredentialDetails = {
    config: string;
    url: string | null;
    username: string;
    notes: string | null;
    hasPassword: boolean;
};
export type PasswordRecord = { id: number; client_id: number; entries: CredentialDetails[] };
export type PasswordClient = { id: number; name: string; password_configs: string[] };
