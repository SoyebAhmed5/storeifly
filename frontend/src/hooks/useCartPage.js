import { useAuth } from "@clerk/react";

import { useCart } from "../store/cart";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import { useState } from "react";

export default function useCartPage() {
  const { getToken } = useAuth();
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const removeItem = useCart((s) => s.removeItem);

  const {
    data,
    isLoading: productsLoading,
    isError: productsError,
  } = useQuery({
    queryKey: ["products"],
    queryFn: () => apiFetch("/api/products"),
    enabled: items.length > 0,
  });

  const products = data?.products ?? [];
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = items.map((line) => ({
    line,
    product: byId.get(line.productId) ?? null,
  }));

  const subtotal = lines.reduce((sum, { line, product: p }) => {
    if (!p) return sum;
    return sum + p.priceCents * line.quantity;
  }, 0);

//   async function checkout() {
//     setCheckoutLoading(true);

//     // try {
//       const body = {
//         items: items.map((i) => ({
//           productId: i.productId,
//           quantity: i.quantity,
//         })),
//       };

//       const res = await apiFetch("/api/checkout", {
//         getToken,
//         method: "POST",
//         body,
//       });

//       if (res?.checkoutUrl) {
//         window.location.href = res.checkoutUrl;
//         return;
//       }

// // FOR DEBUGGING PURPOSES, COMMENTING OUT THE ERROR THROWING AND FINALLY BLOCK
    
//     //   throw new Error("Checkout URL was not returned");
//     // } catch (error) {
//     //   console.error("Checkout failed:", error);
//     //   throw error;
//     // }
//     // finally {
//     //   setCheckoutLoading(false);
//       // }
//       setCheckoutLoading(false);
  //   }
  
  async function checkout() {
    setCheckoutLoading(true);

    try {
      const body = {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      const result = await apiFetch("/api/checkout", {
        getToken,
        method: "POST",
        body,
      });

      if (!result?.checkoutUrl) {
        throw new Error("Checkout URL not received");
      }

      window.location.href = result.checkoutUrl;
    } catch (error) {
      console.error("Checkout failed:", error);
      alert(error.message || "Unable to process checkout.");
    } finally {
      setCheckoutLoading(false);
    }
  }

  return {
    items,
    setQty,
    removeItem,
    productsLoading,
    productsError,
    lines,
    subtotal,
    checkout,
    checkoutLoading,
  };
}
