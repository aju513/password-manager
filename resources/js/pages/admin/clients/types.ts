export type ClientRecord = {
    id: number;
    name: string;
    logo_path: string | null;
    contact_person_name: string;
    email: string;
    phone: string | null;
    status: 'prospect' | 'active' | 'on_hold' | 'inactive';
    assigned_to: number | null;
    onboarded_on: string;
    launched_on: string | null;
    address: string | null;
    notes: string | null;
    password_configs: string[];
};
