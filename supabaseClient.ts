
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://fqicfxzdcfkbaugasbmh.supabase.co";
const supabaseAnonKey = "sb_publishable_MdMI-WGJwIc-5BGyvdWYkw_-VMtFJqO";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
