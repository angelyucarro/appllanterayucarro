export type UserRole = 'super_admin' | 'supervisor' | 'operador' | 'viewer';
export type UnitStatus = 'active' | 'maintenance' | 'inactive';
export type TireStatus = 'mounted' | 'storage' | 'repair' | 'damaged' | 'scrap';
export type TireCondition = 'good' | 'fair' | 'poor' | 'critical';

export interface Company {
    company_id: string;
    name: string;
    prefix: string;
    color_code?: string;
    rfc?: string;
    address?: string;
    phone?: string;
    email?: string;
    created_at?: string;
}

export interface User {
    user_id: string;
    company_id?: string;
    role: UserRole;
    full_name?: string;
    phone?: string;
    active: boolean;
    created_at?: string;
}

export interface Unit {
    unit_id: string;
    company_id: string;
    economic_number: string;
    tractor_id: string;
    trailer1_id: string;
    dolly_id: string;
    trailer2_id: string;
    year?: number;
    brand?: string;
    model?: string;
    vin?: string;
    status: UnitStatus;
    current_odometer: number;
    license_plate_tractor?: string;
    license_plate_t1?: string;
    license_plate_t2?: string;
    license_plate_dolly?: string;
    created_at?: string;
}

export interface Tire {
    tire_id: string;
    serial_number: string;
    brand: string;
    model?: string;
    pattern?: string;
    size?: string;
    dot_code?: string;
    purchase_date?: string;
    purchase_price?: number;
    supplier_id?: string;
    current_status: TireStatus;
    current_unit_id?: string;
    current_position?: string;
    total_mileage: number;
    remaining_tread_depth?: number;
    retreaded: boolean;
    retread_count: number;
    company_id?: string;
    created_at?: string;
}
