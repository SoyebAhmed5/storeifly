import { Link, useSearchParams } from "react-router";
import { useCart } from "../store/cart";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useAuth } from "@clerk/react";
import { apiFetch } from "../lib/api.js";
import { CheckCircle2Icon, PackageIcon } from "lucide-react";

function CheckoutReturnPage() {
  const clearCart = useCart((s) => s.clear);
  const { getToken, isSignedIn } = useAuth();
  const [params] = useSearchParams();
  const checkoutId = params.get("checkout_id");
  const queryClient = useQueryClient();

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  // Polar webhook fulfillment is asynchronous. Poll the orders endpoint until
  // this checkout appears, then refresh the shared Orders query.
  const orderCheck = useQuery({
    queryKey: ["checkout-order-confirmation", checkoutId],
    queryFn: () => apiFetch("/api/orders", { getToken }),
    enabled: Boolean(checkoutId && isSignedIn),
    refetchInterval: (query) => {
      const orders = query.state.data?.orders ?? [];
      const isCreated = orders.some(
        (order) => order.polarCheckoutId === checkoutId,
      );
      return isCreated ? false : 2000;
    },
    refetchIntervalInBackground: false,
  });

  const orderCreated = (orderCheck.data?.orders ?? []).some(
    (order) => order.polarCheckoutId === checkoutId,
  );

  useEffect(() => {
    if (orderCreated) {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    }
  }, [orderCreated, queryClient]);

  return (
    <div className="mx-auto max-w-lg text-center">
      <div className="avatar placeholder mx-auto mb-4">
        <div className="w-16 rounded-full bg-success/20 text-success flex items-center justify-center">
          <CheckCircle2Icon className="size-10" aria-hidden />
        </div>
      </div>

      <h1 className="text-2xl font-bold text-base-content">
        Thanks for your order
      </h1>

      <p className="mt-4 text-base-content/70">
        Your payment is being confirmed and your order is being added to your
        account. Once it appears, open it from your orders list for support
        chat.
      </p>

      {checkoutId ? (
        <p className="mt-2 font-mono text-xs text-base-content/50">
          Checkout: {checkoutId}
        </p>
      ) : null}

      {checkoutId && !orderCreated && isSignedIn ? (
        <p className="mt-4 text-sm text-base-content/65" role="status">
          {orderCheck.isError
            ? "We are still checking your order. You can visit Orders and refresh in a moment."
            : "Confirming order… This may take a few seconds."}
        </p>
      ) : null}

      {orderCreated ? (
        <p className="mt-4 text-sm font-medium text-success" role="status">
          Order saved successfully. It is now available in your orders.
        </p>
      ) : null}

      <Link to="/orders" className="btn btn-primary mt-8 gap-2">
        <PackageIcon className="size-4" aria-hidden />
        View orders
      </Link>
    </div>
  );
}

export default CheckoutReturnPage;
