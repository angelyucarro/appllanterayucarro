-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- COMPANIES
CREATE TABLE companies (
    company_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    prefix TEXT NOT NULL UNIQUE, -- Y, T, LM, CR, CA
    color_code TEXT,
    rfc TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- USERS (Extends auth.users)
CREATE TABLE public.users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(company_id),
    role TEXT CHECK (role IN ('super_admin', 'admin_empresa', 'supervisor', 'operador', 'viewer')),
    full_name TEXT,
    phone TEXT,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- UNITS
CREATE TABLE units (
    unit_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(company_id) NOT NULL,
    economic_number TEXT NOT NULL, -- Y115
    tractor_id TEXT NOT NULL, -- Y115
    trailer1_id TEXT NOT NULL, -- Y115T1
    dolly_id TEXT NOT NULL, -- Y115D
    trailer2_id TEXT NOT NULL, -- Y115T2
    year INTEGER,
    brand TEXT,
    model TEXT,
    vin TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'inactive')),
    current_odometer INTEGER DEFAULT 0,
    license_plate_tractor TEXT,
    license_plate_t1 TEXT,
    license_plate_t2 TEXT,
    license_plate_dolly TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(company_id, economic_number)
);

-- TIRES
CREATE TABLE tires (
    tire_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    serial_number TEXT NOT NULL UNIQUE,
    brand TEXT NOT NULL,
    model TEXT,
    pattern TEXT,
    dot_code TEXT,
    purchase_date DATE,
    purchase_price DECIMAL(10, 2),
    supplier_id UUID, -- Optional FK to a suppliers table if needed
    current_status TEXT CHECK (current_status IN ('mounted', 'storage', 'repair', 'damaged', 'scrap')),
    current_unit_id UUID REFERENCES units(unit_id),
    current_position TEXT, -- 1-36, R2, R6
    total_mileage INTEGER DEFAULT 0,
    remaining_tread_depth DECIMAL(4, 1), -- mm
    retreaded BOOLEAN DEFAULT FALSE,
    retread_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TIRE EVENTS
CREATE TABLE tire_events (
    event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type TEXT CHECK (event_type IN ('mount', 'dismount', 'inspection', 'damage', 'rotation', 'repair', 'scrap')),
    tire_id UUID REFERENCES tires(tire_id) NOT NULL,
    unit_id UUID REFERENCES units(unit_id),
    position TEXT,
    tread_depth DECIMAL(4, 1),
    tire_pressure DECIMAL(5, 1),
    condition TEXT CHECK (condition IN ('good', 'fair', 'poor', 'critical')),
    damage_type TEXT,
    damage_severity TEXT, -- low, medium, high
    damage_location TEXT,
    repairable BOOLEAN,
    odometer_reading INTEGER,
    inspector_id UUID REFERENCES public.users(user_id),
    notes TEXT,
    photos JSONB, -- Array of URLs
    company_id UUID REFERENCES companies(company_id), -- Denormalized for easy RLS
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS POLICIES
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE tires ENABLE ROW LEVEL SECURITY;
ALTER TABLE tire_events ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's company_id
CREATE OR REPLACE FUNCTION get_user_company_id()
RETURNS UUID AS $$
BEGIN
  RETURN (SELECT company_id FROM public.users WHERE user_id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
BEGIN
  RETURN (SELECT role FROM public.users WHERE user_id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- POLICIES (Simplified for brevity, adapt as needed)

-- Companies: Users can read their own company
CREATE POLICY "Users can view their own company" ON companies
    FOR SELECT USING (company_id = get_user_company_id() OR get_user_role() = 'super_admin');

-- Users: Users can view users in their company
CREATE POLICY "Users can view colleagues" ON public.users
    FOR SELECT USING (company_id = get_user_company_id() OR get_user_role() = 'super_admin');

-- Units: Read access for company members
CREATE POLICY "View units of same company" ON units
    FOR SELECT USING (company_id = get_user_company_id() OR get_user_role() = 'super_admin');

-- Tires: Read access? Tires might move between companies? Assuming NO for now.
-- If tires are owned by company, we need company_id on tires table too.
-- The SRS says "Control de asignación de llantas por unidad, posición y empresa", implying tires belong to an enterprise.
-- However, the tires table definition in SRS doesn't explicitly list company_id, but it links to current_unit_id which has company_id.
-- But unmounted tires (storage) need an owner.
-- I WILL ADD company_id TO TIRES TABLE for RLS.

ALTER TABLE tires ADD COLUMN company_id UUID REFERENCES companies(company_id);

CREATE POLICY "View tires of same company" ON tires
    FOR SELECT USING (company_id = get_user_company_id() OR get_user_role() = 'super_admin');

-- Tire Events: Read/Insert for company members
CREATE POLICY "View events of same company" ON tire_events
    FOR SELECT USING (company_id = get_user_company_id() OR get_user_role() = 'super_admin');

CREATE POLICY "Insert events for same company" ON tire_events
    FOR INSERT WITH CHECK (company_id = get_user_company_id() OR get_user_role() = 'super_admin');

-- Triggers for automatic ID generation (Optional/Advanced)
-- For now, we'll handle ID generation in the application logic as requested in the implementation plan.
