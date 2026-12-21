import { supabase } from "./supabase";

export const testConnection = async () => {
  const { data, error } = await supabase
    .from("projects")
    .select("*");

  if (error) {
    console.error("Supabase connection failed:", error.message);
    return;
  }

  console.log("Supabase connected successfully!");
  console.log("Projects:", data);
};