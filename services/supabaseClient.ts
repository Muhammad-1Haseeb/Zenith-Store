import { createClient } from '@supabase/supabase-js';
import { Database } from '../types';

// The keys to the kingdom, as provided by the master.
export const SUPABASE_URL = 'https://zirfiaffifoqauixepsq.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InppcmZpYWZmaWZvcWF1aXhlcHNxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM0NDEyODQsImV4cCI6MjA2OTAxNzI4NH0.BSHfPbsvaPBScPWuEXA36WYsD6w6ggngoliJ1wuVBN0';

// Helper function to check if the client is configured
export const isSupabaseConfigured = (): boolean => {
    return !!SUPABASE_URL && !!SUPABASE_ANON_KEY;
};

// Create and export the Supabase client
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    realtime: {
        params: {
            eventsPerSecond: 10,
        },
    }
});
