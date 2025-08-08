// src/utils/supabaseClient.js

import { createClient } from '@supabase/supabase-js';

// On récupère les variables d'environnement (.env.local)
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_KEY;

// Sécurité: on check que les clés sont bien présentes
if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "[Axiofleet/Supabase] Les variables d'environnement REACT_APP_SUPABASE_URL et/ou REACT_APP_SUPABASE_KEY sont manquantes. " +
    "Vérifiez votre fichier .env.local à la racine du projet."
  );
}

// On exporte le client Supabase pour l'utiliser partout dans le projet
export const supabase = createClient(supabaseUrl, supabaseKey);
