import { useEffect, useState } from "react";
import { dbToProduct, type DbProduct } from "@/data/catalog";
export { dbToProduct, type DbProduct } from "@/data/catalog";
import type { Product } from "@/data/products";

export interface AdminUser {
  id: string;
  user_id: string;
  email: string;
  status: "pending" | "approved" | "rejected";
  requested_role: "admin" | "user";
  approved_role: "admin" | "user" | null;
  created_at: string;
  updated_at: string;
}

export const useActiveProducts = (initialProducts?: Product[]) => {
  const [products, setProducts] = useState<Product[]>(initialProducts ?? []);
  const [loading, setLoading] = useState(initialProducts === undefined);

  useEffect(() => {
    if (initialProducts !== undefined) return;
    let mounted = true;
    (async () => {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data, error } = await supabase
        .from("produtos")
        .select("*")
        .eq("ativo", true)
        .order("destaque_ordem", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });
      if (!mounted) return;
      if (!error && data) setProducts((data as DbProduct[]).map(dbToProduct));
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [initialProducts]);

  return { products, loading };
};
