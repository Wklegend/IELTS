/* RPI IELTS platform settings. Fill in ONE backend, save this file, and upload the folder again.
   Google Sheets: the web app URL from Apps Script (Deploy > Manage deployments), ending in /exec.
   Supabase: the Project URL and anon public key (never the service_role key). */
window.RPI_CONFIG = {
  // Google Sheets: paste the Apps Script web app URL (ends in /exec). Leave as is to use Supabase instead.
  sheetsUrl: "https://script.google.com/macros/s/AKfycbybptjIdlLJCWE_zdz7zQzfWNA_ghJkn-NCEGj2NHqzYjjlNgMwiCpFppJ5Tk3VlwBj/exec",
  // Supabase (cloud or RPI server): used only when sheetsUrl is not filled in.
  supabaseUrl: "PASTE-YOUR-PROJECT-URL-HERE",
  supabaseAnonKey: "PASTE-YOUR-ANON-PUBLIC-KEY-HERE",
  allowedDomains: ["rpi.edu.sa"],
  speechLang: "en-GB"
};
