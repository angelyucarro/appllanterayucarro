import { supabase } from '@/lib/supabase';

export interface TireEventData {
    event_type: 'mount' | 'dismount' | 'inspection' | 'damage' | 'rotation' | 'repair' | 'scrap';
    tire_id: string;
    unit_id: string;
    position: string;
    tread_depth?: number;
    tire_pressure?: number;
    condition?: 'good' | 'fair' | 'poor' | 'critical';
    damage_type?: string;
    damage_severity?: string;
    damage_location?: string;
    repairable?: boolean;
    odometer_reading?: number;
    notes?: string;
    photos?: string[]; // JSONB in DB
    company_id?: string;
}

export const eventService = {
    async createEvent(eventData: TireEventData) {
        const { data, error } = await supabase
            .from('tire_events')
            .insert(eventData)
            .select()
            .single();

        if (error) throw error;

        // Update Tire and Unit state based on event type
        // This should ideally be a Database Transaction or handled via Postgres Triggers
        // For Frontend-driven logic (less safe but fast for prototype):

        if (eventData.event_type === 'mount') {
            await supabase.from('tires').update({
                current_unit_id: eventData.unit_id,
                current_position: eventData.position,
                current_status: 'mounted'
            }).eq('tire_id', eventData.tire_id);
        } else if (eventData.event_type === 'dismount') {
            await supabase.from('tires').update({
                current_unit_id: null,
                current_position: null,
                current_status: 'storage' // Return to storage by default
            }).eq('tire_id', eventData.tire_id);
        } else if (eventData.event_type === 'inspection') {
            // Update tire stats if inspecting
            if (eventData.tread_depth !== undefined) {
                await supabase.from('tires').update({
                    remaining_tread_depth: eventData.tread_depth
                }).eq('tire_id', eventData.tire_id);
            }
        }

        return data;
    },

    async getEventsByUnit(unitId: string) {
        const { data, error } = await supabase
            .from('tire_events')
            .select(`
            *,
            tires (serial_number, brand)
        `)
            .eq('unit_id', unitId)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    }
};
