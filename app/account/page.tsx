
// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import { createClient } from "@/lib/supabase/client";

// type AccountMode = "signin" | "signup" | "forgot" | "reset";

// export default function AccountPage() {
//   const supabase = useMemo(() => createClient(), []);
//   const router = useRouter();

//   const [mode, setMode] = useState<AccountMode>("signin");
//   const [fullName, setFullName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [checkingSession, setCheckingSession] = useState(true);
//   const [userEmail, setUserEmail] = useState("");
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let mounted = true;

//     const {
//       data: { subscription },
//     } = supabase.auth.onAuthStateChange((event, session) => {
//       if (!mounted) return;

//       if (event === "PASSWORD_RECOVERY") {
//         setMode("reset");
//         setMessage("Choose a new password for your account.");
//         setError("");
//       }

//       if (event === "SIGNED_IN" && session?.user) {
//         setUserEmail(session.user.email ?? "");
//       }

//       if (event === "SIGNED_OUT") {
//         setUserEmail("");
//       }
//     });

//     supabase.auth
//       .getSession()
//       .then(({ data, error: sessionError }) => {
//         if (!mounted) return;

//         if (sessionError) {
//           setError("We couldn't check your sign-in status. Please refresh.");
//         }

//         const session = data.session;

//         if (session?.user) {
//           setUserEmail(session.user.email ?? "");
//         }

//         const params = new URLSearchParams(window.location.search);

//         if (params.get("mode") === "reset") {
//           setMode("reset");
//           setMessage("Choose a new password for your account.");
//         }

//         if (params.get("verified") === "1") {
//           setMessage("Your email has been verified. You can now sign in.");
//           setMode("signin");
//         }

//         setCheckingSession(false);
//       })
//       .catch(() => {
//         if (!mounted) return;
//         setError("We couldn't check your sign-in status. Please refresh.");
//         setCheckingSession(false);
//       });

//     return () => {
//       mounted = false;
//       subscription.unsubscribe();
//     };
//   }, [supabase]);

//   function changeMode(nextMode: AccountMode) {
//     setMode(nextMode);
//     setMessage("");
//     setError("");
//     setPassword("");
//     setConfirmPassword("");
//   }

//   async function handleSubmit(
//     event: React.FormEvent<HTMLFormElement>
//   ) {
//     event.preventDefault();
//     setMessage("");
//     setError("");

//     const normalizedEmail = email.trim().toLowerCase();

//     if (!normalizedEmail) {
//       setError("Please enter your email address.");
//       return;
//     }

//     if (mode === "signup" && !fullName.trim()) {
//       setError("Please enter your full name.");
//       return;
//     }

//     if (mode === "signup" || mode === "reset") {
//       if (password.length < 8) {
//         setError("Your password must be at least 8 characters long.");
//         return;
//       }

//       if (password !== confirmPassword) {
//         setError("Your passwords do not match.");
//         return;
//       }
//     }

//     setLoading(true);

//     try {
//       if (mode === "signup") {
//         const { data, error: authError } =
//           await supabase.auth.signUp({
//             email: normalizedEmail,
//             password,
//             options: {
//               data: {
//                 full_name: fullName.trim(),
//               },
//               emailRedirectTo: `${window.location.origin}/account?verified=1`,
//             },
//           });

//         if (authError) throw authError;

//         if (data.session) {
//           setUserEmail(data.user?.email ?? normalizedEmail);
//           setMessage("Your account has been created successfully.");
//         } else {
//           setMessage(
//             "Account created. Please check your email for the verification link before signing in."
//           );
//           setMode("signin");
//           setPassword("");
//           setConfirmPassword("");
//         }
//       } else if (mode === "signin") {
//         const { data, error: authError } =
//           await supabase.auth.signInWithPassword({
//             email: normalizedEmail,
//             password,
//           });

//         if (authError) throw authError;

//         setUserEmail(data.user.email ?? normalizedEmail);
//         setMessage("You have signed in successfully.");
//         setPassword("");
//       } else if (mode === "forgot") {
//         const { error: authError } =
//           await supabase.auth.resetPasswordForEmail(
//             normalizedEmail,
//             {
//               redirectTo: `${window.location.origin}/account?mode=reset`,
//             }
//           );

//         if (authError) throw authError;

//         setMessage(
//           "If an account exists for this email, a password reset link will be sent. Please check your inbox and spam folder."
//         );
//       } else if (mode === "reset") {
//         const { error: authError } =
//           await supabase.auth.updateUser({ password });

//         if (authError) throw authError;

//         setPassword("");
//         setConfirmPassword("");
//         setMode("signin");
//         setMessage("Your password has been updated. Please sign in.");
//       }
//     } catch (err: unknown) {
//       const authMessage =
//         err instanceof Error ? err.message : "";

//       if (/invalid login credentials/i.test(authMessage)) {
//         setError("Email or password is incorrect.");
//       } else if (/email not confirmed/i.test(authMessage)) {
//         setError(
//           "Please verify your email using the link we sent before signing in."
//         );
//       } else if (/already registered|already exists/i.test(authMessage)) {
//         setError(
//           "An account may already exist with this email. Try signing in instead."
//         );
//       } else if (/password should be at least/i.test(authMessage)) {
//         setError("Please choose a stronger password.");
//       } else if (/rate limit|too many requests/i.test(authMessage)) {
//         setError("Too many attempts. Please wait a little and try again.");
//       } else {
//         setError(
//           authMessage ||
//             "Something went wrong. Please try again."
//         );
//       }
//     } finally {
//       setLoading(false);
//     }
//   }

//   async function handleSignOut() {
//     setLoading(true);
//     setError("");

//     const { error: signOutError } = await supabase.auth.signOut();

//     setLoading(false);

//     if (signOutError) {
//       setError("We couldn't sign you out. Please try again.");
//       return;
//     }

//     setUserEmail("");
//     setMessage("You have signed out.");
//     changeMode("signin");
//     router.refresh();
//   }

//   const titles: Record<AccountMode, string> = {
//     signin: "Welcome back",
//     signup: "Create your account",
//     forgot: "Reset your password",
//     reset: "Choose a new password",
//   };

//   if (checkingSession) {
//     return (
//       <main className="account-page">
//         <div className="account-card">
//           <p className="account-muted">Loading your account...</p>
//         </div>
//         <style jsx>{`
//           .account-page {
//             min-height: 65vh;
//             display: grid;
//             place-items: center;
//             padding: 48px 20px;
//             background: #f7f6f3;
//           }
//           .account-card {
//             width: 100%;
//             max-width: 460px;
//             padding: 36px;
//             background: #fff;
//             border: 1px solid #e8e5df;
//           }
//           .account-muted {
//             color: #666;
//             text-align: center;
//           }
//         `}</style>
//       </main>
//     );
//   }

//   if (userEmail && mode !== "reset") {
//     return (
//       <main className="account-page">
//         <section className="account-card">
//           <p className="account-eyebrow">DC CLOTHINGS</p>
//           <h1>Your account</h1>
//           <p className="account-muted">
//             You are signed in as:
//           </p>
//           <p className="account-email">{userEmail}</p>

//           {message && (
//             <p className="account-message" role="status">
//               {message}
//             </p>
//           )}

//           {error && (
//             <p className="account-error" role="alert">
//               {error}
//             </p>
//           )}

//           <button
//             className="account-button"
//             onClick={() => router.push("/")}
//           >
//             Continue shopping
//           </button>

//           <button
//             className="account-secondary-button"
//             onClick={handleSignOut}
//             disabled={loading}
//           >
//             {loading ? "Signing out..." : "Sign out"}
//           </button>
//         </section>

//         <style jsx>{`
//           .account-page {
//             min-height: 65vh;
//             display: grid;
//             place-items: center;
//             padding: 48px 20px;
//             background: #f7f6f3;
//           }
//           .account-card {
//             width: 100%;
//             max-width: 460px;
//             padding: 36px;
//             background: #fff;
//             border: 1px solid #e8e5df;
//           }
//           .account-eyebrow {
//             font-size: 12px;
//             letter-spacing: 2px;
//             font-weight: 700;
//             color: #777;
//           }
//           h1 {
//             font-size: 30px;
//             margin: 12px 0 24px;
//             color: #171717;
//           }
//           .account-muted {
//             color: #666;
//           }
//           .account-email {
//             font-weight: 600;
//             overflow-wrap: anywhere;
//           }
//           .account-message,
//           .account-error {
//             padding: 12px;
//             font-size: 14px;
//             line-height: 1.5;
//           }
//           .account-message {
//             background: #f0f5ed;
//             color: #28552c;
//           }
//           .account-error {
//             background: #fff0f0;
//             color: #a11;
//           }
//           .account-button,
//           .account-secondary-button {
//             width: 100%;
//             min-height: 48px;
//             margin-top: 12px;
//             cursor: pointer;
//           }
//           .account-button {
//             background: #171717;
//             color: white;
//             border: 1px solid #171717;
//           }
//           .account-secondary-button {
//             background: white;
//             color: #171717;
//             border: 1px solid #ddd;
//           }
//           button:disabled {
//             opacity: 0.6;
//             cursor: not-allowed;
//           }
//           @media (max-width: 480px) {
//             .account-card {
//               padding: 26px 20px;
//             }
//           }
//         `}</style>
//       </main>
//     );
//   }

//   return (
//     <main className="account-page">
//       <section className="account-card">
//         <p className="account-eyebrow">DC CLOTHINGS</p>
//         <h1>{titles[mode]}</h1>
//         <p className="account-intro">
//           {mode === "signin" &&
//             "Sign in to access your customer account."}
//           {mode === "signup" &&
//             "Create an account to make future shopping easier."}
//           {mode === "forgot" &&
//             "Enter your email address and we'll send instructions if an account exists."}
//           {mode === "reset" &&
//             "Choose a strong password for your account."}
//         </p>

//         {message && (
//           <p className="account-message" role="status">
//             {message}
//           </p>
//         )}

//         {error && (
//           <p className="account-error" role="alert">
//             {error}
//           </p>
//         )}

//         <form onSubmit={handleSubmit}>
//           {mode === "signup" && (
//             <label>
//               Full name
//               <input
//                 type="text"
//                 autoComplete="name"
//                 value={fullName}
//                 onChange={(event) =>
//                   setFullName(event.target.value)
//                 }
//                 placeholder="Enter your full name"
//                 required
//               />
//             </label>
//           )}

//           {mode !== "reset" && (
//             <label>
//               Email address
//               <input
//                 type="email"
//                 autoComplete="email"
//                 value={email}
//                 onChange={(event) =>
//                   setEmail(event.target.value)
//                 }
//                 placeholder="you@example.com"
//                 required
//               />
//             </label>
//           )}

//           {(mode === "signin" ||
//             mode === "signup" ||
//             mode === "reset") && (
//             <label>
//               {mode === "reset" ? "New password" : "Password"}
//               <div className="password-wrap">
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   autoComplete={
//                     mode === "signin"
//                       ? "current-password"
//                       : "new-password"
//                   }
//                   value={password}
//                   onChange={(event) =>
//                     setPassword(event.target.value)
//                   }
//                   placeholder={
//                     mode === "reset"
//                       ? "Enter your new password"
//                       : "At least 8 characters"
//                   }
//                   minLength={8}
//                   required
//                 />
//                 <button
//                   type="button"
//                   className="show-password"
//                   onClick={() =>
//                     setShowPassword((current) => !current)
//                   }
//                 >
//                   {showPassword ? "Hide" : "Show"}
//                 </button>
//               </div>
//             </label>
//           )}

//           {(mode === "signup" || mode === "reset") && (
//             <label>
//               Confirm password
//               <input
//                 type={showPassword ? "text" : "password"}
//                 autoComplete="new-password"
//                 value={confirmPassword}
//                 onChange={(event) =>
//                   setConfirmPassword(event.target.value)
//                 }
//                 placeholder="Enter your password again"
//                 minLength={8}
//                 required
//               />
//             </label>
//           )}

//           <button
//             className="account-button"
//             type="submit"
//             disabled={loading}
//           >
//             {loading
//               ? "Please wait..."
//               : mode === "signin"
//                 ? "Sign In"
//                 : mode === "signup"
//                   ? "Create Account"
//                   : mode === "forgot"
//                     ? "Send Reset Link"
//                     : "Update Password"}
//           </button>
//         </form>

//         <div className="account-links">
//           {mode === "signin" && (
//             <>
//               <button
//                 type="button"
//                 onClick={() => changeMode("forgot")}
//               >
//                 Forgot password?
//               </button>
//               <p>
//                 New to DCClothings?{" "}
//                 <button
//                   type="button"
//                   onClick={() => changeMode("signup")}
//                 >
//                   Create an account
//                 </button>
//               </p>
//             </>
//           )}

//           {mode === "signup" && (
//             <p>
//               Already have an account?{" "}
//               <button
//                 type="button"
//                 onClick={() => changeMode("signin")}
//               >
//                 Sign in
//               </button>
//             </p>
//           )}

//           {mode === "forgot" && (
//             <button
//               type="button"
//               onClick={() => changeMode("signin")}
//             >
//               Back to sign in
//             </button>
//           )}

//           {mode === "reset" && (
//             <button
//               type="button"
//               onClick={() => changeMode("signin")}
//             >
//               Back to sign in
//             </button>
//           )}
//         </div>
//       </section>

//       <style jsx>{`
//         .account-page {
//           min-height: 65vh;
//           display: grid;
//           place-items: center;
//           padding: 56px 20px;
//           background: #f7f6f3;
//         }
//         .account-card {
//           width: 100%;
//           max-width: 460px;
//           padding: 40px;
//           background: #fff;
//           border: 1px solid #e8e5df;
//         }
//         .account-eyebrow {
//           margin: 0 0 12px;
//           font-size: 12px;
//           font-weight: 700;
//           letter-spacing: 2px;
//           color: #777;
//         }
//         h1 {
//           margin: 0 0 12px;
//           font-size: 32px;
//           line-height: 1.2;
//           font-weight: 500;
//           color: #171717;
//         }
//         .account-intro {
//           margin: 0 0 24px;
//           color: #666;
//           font-size: 14px;
//           line-height: 1.6;
//         }
//         form {
//           display: grid;
//           gap: 18px;
//         }
//         label {
//           display: grid;
//           gap: 8px;
//           color: #292929;
//           font-size: 14px;
//           font-weight: 500;
//         }
//         input {
//           box-sizing: border-box;
//           width: 100%;
//           min-height: 48px;
//           padding: 12px 14px;
//           border: 1px solid #d8d5cf;
//           border-radius: 0;
//           background: #fff;
//           color: #171717;
//           font: inherit;
//           outline-offset: 2px;
//         }
//         input:focus {
//           border-color: #171717;
//           outline: 1px solid #171717;
//         }
//         .password-wrap {
//           display: flex;
//           align-items: center;
//           position: relative;
//         }
//         .password-wrap input {
//           padding-right: 65px;
//         }
//         .show-password {
//           position: absolute;
//           right: 12px;
//           border: 0;
//           background: transparent;
//           color: #555;
//           cursor: pointer;
//           font-size: 12px;
//         }
//         .account-button {
//           width: 100%;
//           min-height: 50px;
//           margin-top: 4px;
//           border: 1px solid #171717;
//           background: #171717;
//           color: #fff;
//           cursor: pointer;
//           font: inherit;
//           font-weight: 600;
//         }
//         .account-button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }
//         .account-links {
//           margin-top: 22px;
//           text-align: center;
//           font-size: 14px;
//           color: #666;
//         }
//         .account-links p {
//           line-height: 1.8;
//         }
//         .account-links button {
//           border: 0;
//           padding: 0;
//           background: transparent;
//           color: #171717;
//           text-decoration: underline;
//           text-underline-offset: 3px;
//           cursor: pointer;
//           font: inherit;
//         }
//         .account-message,
//         .account-error {
//           margin: 0 0 18px;
//           padding: 12px;
//           font-size: 13px;
//           line-height: 1.6;
//           overflow-wrap: anywhere;
//         }
//         .account-message {
//           background: #f0f5ed;
//           color: #28552c;
//         }
//         .account-error {
//           background: #fff0f0;
//           color: #a11;
//         }
//         @media (max-width: 480px) {
//           .account-page {
//             padding: 32px 16px;
//           }
//           .account-card {
//             padding: 28px 20px;
//           }
//           h1 {
//             font-size: 28px;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }


"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AccountMode = "signin" | "signup" | "forgot" | "reset";

type OrderSummary = {
  id: string;
  order_number: string;
  order_status: string;
  payment_status: string;
  total_amount: number;
  created_at: string;
  subtotal?: number;
  delivery_fee?: number;
  discount_amount?: number;
};

type OrderItem = {
  id: string;
  product_name: string;
  size: string | null;
  color: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  discount_amount?: number;
};

type OrderDetail = OrderSummary & {
  customer_name: string;
  customer_email: string | null;
  customer_phone: string;
  delivery_address: string;
  delivery_city: string | null;
  delivery_state: string | null;
  payment_reference: string | null;
  promotion_name: string | null;
  discount_percentage?: number;
  fulfillment_method?: string;
  is_gift?: boolean;
  gift_recipient_name?: string | null;
  gift_recipient_phone?: string | null;
  gift_message?: string | null;
  notes?: string | null;
  items: OrderItem[];
};

function formatStatus(status: string | null) {
  if (!status) return "—";
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function AccountPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [mode, setMode] = useState<AccountMode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<Record<string, OrderDetail>>({});
  const [orderDetailLoadingId, setOrderDetailLoadingId] = useState<string | null>(null);
  const [orderDetailError, setOrderDetailError] = useState("");
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY") {
        setMode("reset");
        setMessage("Choose a new password for your account.");
        setError("");
      }

      if (event === "SIGNED_IN" && session?.user) {
        setUserEmail(session.user.email ?? "");
      }

      if (event === "SIGNED_OUT") {
        setUserEmail("");
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!mounted) return;

        if (sessionError) {
          setError("We couldn't check your sign-in status. Please refresh.");
        }

        const session = data.session;

        if (session?.user) {
          setUserEmail(session.user.email ?? "");
        }

        const params = new URLSearchParams(window.location.search);

        if (params.get("mode") === "reset") {
          setMode("reset");
          setMessage("Choose a new password for your account.");
        }

        if (params.get("verified") === "1") {
          setMessage("Your email has been verified. You can now sign in.");
          setMode("signin");
        }

        setCheckingSession(false);
      })
      .catch(() => {
        if (!mounted) return;
        setError("We couldn't check your sign-in status. Please refresh.");
        setCheckingSession(false);
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await fetch("/api/account/orders", {
        cache: "no-store",
      });

      if (response.status === 401) {
        setOrders([]);
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load your orders.");
      }

      setOrders(data.orders ?? []);
    } catch (err) {
      setOrdersError(
        err instanceof Error
          ? err.message
          : "Unable to load your orders."
      );
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userEmail && mode !== "reset") {
      loadOrders();
    } else {
      setOrders([]);
      setExpandedOrderId(null);
      setOrderDetails({});
      setOrdersError("");
      setOrderDetailError("");
    }
  }, [userEmail, mode, loadOrders]);

  function changeMode(nextMode: AccountMode) {
    setMode(nextMode);
    setMessage("");
    setError("");
    setPassword("");
    setConfirmPassword("");
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (mode === "signup" && !fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (mode === "signup" || mode === "reset") {
      if (password.length < 8) {
        setError("Your password must be at least 8 characters long.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Your passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error: authError } =
          await supabase.auth.signUp({
            email: normalizedEmail,
            password,
            options: {
              data: {
                full_name: fullName.trim(),
              },
              emailRedirectTo: `${window.location.origin}/account?verified=1`,
            },
          });

        if (authError) throw authError;

        if (data.session) {
          setUserEmail(data.user?.email ?? normalizedEmail);
          setMessage("Your account has been created successfully.");
        } else {
          setMessage(
            "Account created. Please check your email for the verification link before signing in."
          );
          setMode("signin");
          setPassword("");
          setConfirmPassword("");
        }
      } else if (mode === "signin") {
        const { data, error: authError } =
          await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });

        if (authError) throw authError;

        setUserEmail(data.user.email ?? normalizedEmail);
        setMessage("You have signed in successfully.");
        setPassword("");
      } else if (mode === "forgot") {
        const { error: authError } =
          await supabase.auth.resetPasswordForEmail(
            normalizedEmail,
            {
              redirectTo: `${window.location.origin}/account?mode=reset`,
            }
          );

        if (authError) throw authError;

        setMessage(
          "If an account exists for this email, a password reset link will be sent. Please check your inbox and spam folder."
        );
      } else if (mode === "reset") {
        const { error: authError } =
          await supabase.auth.updateUser({ password });

        if (authError) throw authError;

        setPassword("");
        setConfirmPassword("");
        setMode("signin");
        setMessage("Your password has been updated. Please sign in.");
      }
    } catch (err: unknown) {
      const authMessage =
        err instanceof Error ? err.message : "";

      if (/invalid login credentials/i.test(authMessage)) {
        setError("Email or password is incorrect.");
      } else if (/email not confirmed/i.test(authMessage)) {
        setError(
          "Please verify your email using the link we sent before signing in."
        );
      } else if (/already registered|already exists/i.test(authMessage)) {
        setError(
          "An account may already exist with this email. Try signing in instead."
        );
      } else if (/password should be at least/i.test(authMessage)) {
        setError("Please choose a stronger password.");
      } else if (/rate limit|too many requests/i.test(authMessage)) {
        setError("Too many attempts. Please wait a little and try again.");
      } else {
        setError(
          authMessage ||
            "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setLoading(true);
    setError("");

    const { error: signOutError } = await supabase.auth.signOut();

    setLoading(false);

    if (signOutError) {
      setError("We couldn't sign you out. Please try again.");
      return;
    }

    setUserEmail("");
    setOrders([]);
    setExpandedOrderId(null);
    setOrderDetails({});
    setMessage("You have signed out.");
    changeMode("signin");
    router.refresh();
  }

  async function toggleOrderDetails(orderId: string) {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }

    setExpandedOrderId(orderId);
    setOrderDetailError("");

    if (orderDetails[orderId]) {
      return;
    }

    setOrderDetailLoadingId(orderId);

    try {
      const response = await fetch(
        `/api/account/orders/${orderId}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to load order details."
        );
      }

      setOrderDetails((current) => ({
        ...current,
        [orderId]: data.order,
      }));
    } catch (err) {
      setOrderDetailError(
        err instanceof Error
          ? err.message
          : "Unable to load order details."
      );
    } finally {
      setOrderDetailLoadingId(null);
    }
  }

  async function handleDownloadInvoice(orderId: string) {
    setDownloadingInvoiceId(orderId);
    setOrdersError("");

    try {
      const response = await fetch(
        `/api/account/orders/${orderId}/invoice`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        let message = "Unable to download invoice.";
        try {
          const data = await response.json();
          if (data?.error) message = data.error;
        } catch {
          // ignore
        }
        throw new Error(message);
      }

      const blob = await response.blob();

      const disposition =
        response.headers.get("Content-Disposition") || "";

      let filename = `DCClothings-Invoice-${orderId}.pdf`;

      const match = /filename="?([^"]+)"?/i.exec(disposition);

      if (match?.[1]) {
        filename = match[1];
      }

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setOrdersError(
        err instanceof Error
          ? err.message
          : "Unable to download invoice."
      );
    } finally {
      setDownloadingInvoiceId(null);
    }
  }

  const titles: Record<AccountMode, string> = {
    signin: "Welcome back",
    signup: "Create your account",
    forgot: "Reset your password",
    reset: "Choose a new password",
  };

  if (checkingSession) {
    return (
      <main className="account-page">
        <div className="account-card">
          <p className="account-muted">Loading your account...</p>
        </div>
        <style jsx>{`
          .account-page {
            min-height: 65vh;
            display: grid;
            place-items: center;
            padding: 48px 20px;
            background: #f7f6f3;
          }
          .account-card {
            width: 100%;
            max-width: 460px;
            padding: 36px;
            background: #fff;
            border: 1px solid #e8e5df;
          }
          .account-muted {
            color: #666;
            text-align: center;
          }
        `}</style>
      </main>
    );
  }

  if (userEmail && mode !== "reset") {
    return (
      <main className="account-signed-in-page">
        <div className="account-signed-in-layout">
          <section className="account-card">
            <p className="account-eyebrow">DC CLOTHINGS</p>
            <h1>Your account</h1>
            <p className="account-muted">You are signed in as:</p>
            <p className="account-email">{userEmail}</p>

            {message && (
              <p className="account-message" role="status">
                {message}
              </p>
            )}

            {error && (
              <p className="account-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="account-button"
              onClick={() => router.push("/")}
            >
              Continue shopping
            </button>

            <button
              className="account-secondary-button"
              onClick={handleSignOut}
              disabled={loading}
            >
              {loading ? "Signing out..." : "Sign out"}
            </button>
          </section>

          <section className="account-orders-section">
            <div className="account-orders-header">
              <div>
                <p className="account-eyebrow">ORDER HISTORY</p>
                <h2>Your orders</h2>
                <p className="account-orders-intro">
                  Track your orders, view status and download invoices.
                </p>
              </div>

              <button
                type="button"
                className="account-refresh-button"
                onClick={loadOrders}
                disabled={ordersLoading}
              >
                {ordersLoading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            {ordersError && (
              <p className="account-error" role="alert">
                {ordersError}
              </p>
            )}

            {ordersLoading && orders.length === 0 ? (
              <p className="account-muted">Loading your orders...</p>
            ) : orders.length === 0 ? (
              <div className="account-empty">
                <p>You haven&apos;t placed any orders yet.</p>
                <button
                  type="button"
                  className="account-outline-button"
                  onClick={() => router.push("/shop")}
                >
                  Start shopping
                </button>
              </div>
            ) : (
              <div className="account-order-list">
                {orders.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  const detail = orderDetails[order.id];
                  const detailLoading = orderDetailLoadingId === order.id;

                  return (
                    <article
                      key={order.id}
                      className={`account-order-card ${
                        isExpanded ? "account-order-card-expanded" : ""
                      }`}
                    >
                      <div className="account-order-summary">
                        <div>
                          <p className="account-order-number">
                            {order.order_number}
                          </p>
                          <p className="account-order-date">
                            {new Date(order.created_at).toLocaleDateString(
                              "en-NG",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </p>
                        </div>

                        <div className="account-order-status-group">
                          <span
                            className={`account-badge order-status order-status-${order.order_status}`}
                          >
                            {formatStatus(order.order_status)}
                          </span>
                          <span
                            className={`account-badge payment-status payment-status-${order.payment_status}`}
                          >
                            {formatStatus(order.payment_status)}
                          </span>
                        </div>

                        <div className="account-order-total">
                          ₦
                          {Number(order.total_amount ?? 0).toLocaleString(
                            "en-NG"
                          )}
                        </div>

                        <div className="account-order-actions">
                          <button
                            type="button"
                            className="account-outline-button"
                            onClick={() => toggleOrderDetails(order.id)}
                          >
                            {isExpanded ? "Hide details" : "View details"}
                          </button>

                          <button
                            type="button"
                            className="account-primary-small-button"
                            onClick={() => handleDownloadInvoice(order.id)}
                            disabled={downloadingInvoiceId === order.id}
                          >
                            {downloadingInvoiceId === order.id
                              ? "Preparing..."
                              : "Invoice PDF"}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="account-order-details">
                          {detailLoading && !detail ? (
                            <p className="account-muted">
                              Loading order details...
                            </p>
                          ) : detail ? (
                            <>
                              <div className="account-order-detail-grid">
                                <div>
                                  <h4>Delivery details</h4>
                                  <p>
                                    <strong>{detail.customer_name}</strong>
                                  </p>
                                  <p>{detail.customer_email}</p>
                                  <p>{detail.customer_phone}</p>
                                  <p>
                                    {detail.delivery_address}
                                    {detail.delivery_city
                                      ? `, ${detail.delivery_city}`
                                      : ""}
                                    {detail.delivery_state
                                      ? `, ${detail.delivery_state}`
                                      : ""}
                                  </p>
                                  {detail.fulfillment_method && (
                                    <p>
                                      Fulfillment:{" "}
                                      {formatStatus(
                                        detail.fulfillment_method
                                      )}
                                    </p>
                                  )}
                                  {detail.payment_reference && (
                                    <p>
                                      Payment reference:{" "}
                                      {detail.payment_reference}
                                    </p>
                                  )}
                                  {detail.notes && (
                                    <p>Notes: {detail.notes}</p>
                                  )}

                                  {detail.is_gift && (
                                    <div>
                                      <h4>Gift details</h4>
                                      <p>
                                        Recipient:{" "}
                                        {detail.gift_recipient_name ?? "—"}
                                      </p>
                                      <p>
                                        Phone:{" "}
                                        {detail.gift_recipient_phone ?? "—"}
                                      </p>
                                      {detail.gift_message && (
                                        <p>Message: {detail.gift_message}</p>
                                      )}
                                    </div>
                                  )}
                                </div>

                                <div>
                                  <h4>Order summary</h4>
                                  <p>
                                    Subtotal: ₦
                                    {Number(
                                      detail.subtotal ?? 0
                                    ).toLocaleString("en-NG")}
                                  </p>
                                  {Number(detail.discount_amount ?? 0) >
                                    0 && (
                                    <p>
                                      Discount
                                      {detail.promotion_name
                                        ? ` (${detail.promotion_name})`
                                        : ""}
                                      : -₦
                                      {Number(
                                        detail.discount_amount ?? 0
                                      ).toLocaleString("en-NG")}
                                    </p>
                                  )}
                                  <p>
                                    Delivery: ₦
                                    {Number(
                                      detail.delivery_fee ?? 0
                                    ).toLocaleString("en-NG")}
                                  </p>
                                  <p className="account-order-grand-total">
                                    Total: ₦
                                    {Number(
                                      detail.total_amount ?? 0
                                    ).toLocaleString("en-NG")}
                                  </p>
                                </div>
                              </div>

                              <h4>Items</h4>
                              <div className="account-order-items-wrap">
                                <table className="account-order-items-table">
                                  <thead>
                                    <tr>
                                      <th>Item</th>
                                      <th>Variant</th>
                                      <th>Qty</th>
                                      <th>Unit price</th>
                                      <th>Discount</th>
                                      <th>Total</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {detail.items.map((item) => (
                                      <tr key={item.id}>
                                        <td>{item.product_name}</td>
                                        <td>
                                          {[item.color, item.size]
                                            .filter(Boolean)
                                            .join(" / ") || "—"}
                                        </td>
                                        <td>{item.quantity}</td>
                                        <td>
                                          ₦
                                          {Number(
                                            item.unit_price
                                          ).toLocaleString("en-NG")}
                                        </td>
                                        <td>
                                          {Number(
                                            item.discount_amount ?? 0
                                          ) > 0
                                            ? `-₦${Number(
                                                item.discount_amount
                                              ).toLocaleString("en-NG")}`
                                            : "—"}
                                        </td>
                                        <td>
                                          ₦
                                          {Number(
                                            item.total_price
                                          ).toLocaleString("en-NG")}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </>
                          ) : orderDetailError ? (
                            <p className="account-error">
                              {orderDetailError}
                            </p>
                          ) : null}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <style jsx>{`
          .account-signed-in-page {
            min-height: 65vh;
            padding: 56px 20px;
            background: #f7f6f3;
          }
          .account-signed-in-layout {
            max-width: 1120px;
            margin: 0 auto;
            display: grid;
            grid-template-columns: 360px minmax(0, 1fr);
            gap: 28px;
            align-items: start;
          }
          .account-card {
            width: 100%;
            max-width: none;
            padding: 36px;
            background: #fff;
            border: 1px solid #e8e5df;
          }
          .account-eyebrow {
            font-size: 12px;
            letter-spacing: 2px;
            font-weight: 700;
            color: #777;
            margin: 0 0 10px;
          }
          h1 {
            font-size: 30px;
            margin: 12px 0 24px;
            color: #171717;
            font-weight: 500;
          }
          .account-muted {
            color: #666;
            margin: 8px 0;
          }
          .account-email {
            font-weight: 600;
            overflow-wrap: anywhere;
            margin: 0 0 16px;
          }
          .account-message,
          .account-error {
            padding: 12px;
            font-size: 14px;
            line-height: 1.5;
            margin: 0 0 14px;
            overflow-wrap: anywhere;
          }
          .account-message {
            background: #f0f5ed;
            color: #28552c;
          }
          .account-error {
            background: #fff0f0;
            color: #a11;
          }
          .account-button,
          .account-secondary-button {
            width: 100%;
            min-height: 48px;
            margin-top: 12px;
            cursor: pointer;
            font: inherit;
          }
          .account-button {
            background: #171717;
            color: white;
            border: 1px solid #171717;
          }
          .account-secondary-button {
            background: white;
            color: #171717;
            border: 1px solid #ddd;
          }
          button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .account-orders-section {
            background: #fff;
            border: 1px solid #e8e5df;
            padding: 32px;
            min-width: 0;
          }
          .account-orders-header {
            display: flex;
            justify-content: space-between;
            gap: 16px;
            align-items: flex-start;
            margin-bottom: 24px;
          }
          .account-orders-header h2 {
            margin: 6px 0 8px;
            font-size: 26px;
            font-weight: 500;
            color: #171717;
          }
          .account-orders-intro {
            margin: 0;
            color: #666;
            font-size: 14px;
            line-height: 1.5;
          }
          .account-refresh-button {
            border: 1px solid #ddd;
            background: #fff;
            color: #171717;
            padding: 10px 14px;
            cursor: pointer;
            font: inherit;
            font-size: 13px;
            white-space: nowrap;
          }
          .account-order-list {
            display: grid;
            gap: 16px;
          }
          .account-order-card {
            border: 1px solid #e8e5df;
            background: #fbfaf8;
          }
          .account-order-summary {
            display: grid;
            grid-template-columns: 1.2fr 1fr auto auto;
            gap: 16px;
            align-items: center;
            padding: 16px 18px;
          }
          .account-order-number {
            margin: 0;
            font-weight: 700;
            color: #171717;
            overflow-wrap: anywhere;
          }
          .account-order-date {
            margin: 4px 0 0;
            font-size: 13px;
            color: #666;
          }
          .account-order-status-group {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }
          .account-badge {
            display: inline-block;
            padding: 5px 9px;
            font-size: 12px;
            font-weight: 600;
            border: 1px solid #ddd;
            background: #fff;
            color: #333;
            text-transform: capitalize;
            white-space: nowrap;
          }
          .order-status-confirmed,
          .order-status-delivered,
          .payment-status-paid {
            background: #f0f5ed;
            border-color: #cfe0c7;
            color: #28552c;
          }
          .order-status-pending,
          .payment-status-pending {
            background: #fff8e6;
            border-color: #f0dca8;
            color: #7a5a00;
          }
          .order-status-cancelled,
          .payment-status-failed {
            background: #fff0f0;
            border-color: #f0c9c9;
            color: #a11;
          }
          .account-order-total {
            font-weight: 700;
            font-size: 16px;
            color: #171717;
            white-space: nowrap;
          }
          .account-order-actions {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
            justify-content: flex-end;
          }
          .account-outline-button,
          .account-primary-small-button {
            min-height: 38px;
            padding: 8px 12px;
            cursor: pointer;
            font: inherit;
            font-size: 13px;
          }
          .account-outline-button {
            background: #fff;
            border: 1px solid #cfcac2;
            color: #171717;
          }
          .account-primary-small-button {
            background: #171717;
            border: 1px solid #171717;
            color: #fff;
          }
          .account-order-details {
            border-top: 1px solid #e8e5df;
            padding: 18px;
            background: #fff;
          }
          .account-order-detail-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 24px;
            margin-bottom: 18px;
          }
          .account-order-details h4 {
            margin: 0 0 8px;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #777;
          }
          .account-order-details p {
            margin: 4px 0;
            font-size: 14px;
            color: #292929;
            overflow-wrap: anywhere;
          }
          .account-order-grand-total {
            font-weight: 700;
            font-size: 16px;
            margin-top: 8px !important;
          }
          .account-order-items-wrap {
            overflow-x: auto;
          }
          .account-order-items-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
          }
          .account-order-items-table th,
          .account-order-items-table td {
            padding: 10px 8px;
            border-bottom: 1px solid #eee;
            text-align: left;
            vertical-align: top;
          }
          .account-order-items-table th {
            background: #f7f6f3;
            font-weight: 600;
            color: #555;
            white-space: nowrap;
          }
          .account-empty {
            padding: 28px;
            border: 1px dashed #d8d5cf;
            text-align: center;
            color: #666;
          }
          .account-empty p {
            margin: 0 0 14px;
          }

          @media (max-width: 900px) {
            .account-signed-in-layout {
              grid-template-columns: 1fr;
            }
            .account-orders-section {
              padding: 24px;
            }
          }
          @media (max-width: 700px) {
            .account-order-summary {
              grid-template-columns: 1fr;
              gap: 10px;
            }
            .account-order-actions {
              justify-content: flex-start;
            }
            .account-order-detail-grid {
              grid-template-columns: 1fr;
            }
          }
          @media (max-width: 480px) {
            .account-signed-in-page {
              padding: 32px 16px;
            }
            .account-card {
              padding: 26px 20px;
            }
            h1 {
              font-size: 28px;
            }
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="account-page">
      <section className="account-card">
        <p className="account-eyebrow">DC CLOTHINGS</p>
        <h1>{titles[mode]}</h1>
        <p className="account-intro">
          {mode === "signin" &&
            "Sign in to access your customer account."}
          {mode === "signup" &&
            "Create an account to make future shopping easier."}
          {mode === "forgot" &&
            "Enter your email address and we'll send instructions if an account exists."}
          {mode === "reset" &&
            "Choose a strong password for your account."}
        </p>

        {message && (
          <p className="account-message" role="status">
            {message}
          </p>
        )}

        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          {mode === "signup" && (
            <label>
              Full name
              <input
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your full name"
                required
              />
            </label>
          )}

          {mode !== "reset" && (
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
          )}

          {(mode === "signin" ||
            mode === "signup" ||
            mode === "reset") && (
            <label>
              {mode === "reset" ? "New password" : "Password"}
              <div className="password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "signin"
                      ? "current-password"
                      : "new-password"
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={
                    mode === "reset"
                      ? "Enter your new password"
                      : "At least 8 characters"
                  }
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="show-password"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>
          )}

          {(mode === "signup" || mode === "reset") && (
            <label>
              Confirm password
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Enter your password again"
                minLength={8}
                required
              />
            </label>
          )}

          <button
            className="account-button"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign In"
                : mode === "signup"
                  ? "Create Account"
                  : mode === "forgot"
                    ? "Send Reset Link"
                    : "Update Password"}
          </button>
        </form>

        <div className="account-links">
          {mode === "signin" && (
            <>
              <button
                type="button"
                onClick={() => changeMode("forgot")}
              >
                Forgot password?
              </button>
              <p>
                New to DCClothings?{" "}
                <button
                  type="button"
                  onClick={() => changeMode("signup")}
                >
                  Create an account
                </button>
              </p>
            </>
          )}

          {mode === "signup" && (
            <p>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => changeMode("signin")}
              >
                Sign in
              </button>
            </p>
          )}

          {mode === "forgot" && (
            <button
              type="button"
              onClick={() => changeMode("signin")}
            >
              Back to sign in
            </button>
          )}

          {mode === "reset" && (
            <button
              type="button"
              onClick={() => changeMode("signin")}
            >
              Back to sign in
            </button>
          )}
        </div>
      </section>

      <style jsx>{`
        .account-page {
          min-height: 65vh;
          display: grid;
          place-items: center;
          padding: 56px 20px;
          background: #f7f6f3;
        }
        .account-card {
          width: 100%;
          max-width: 460px;
          padding: 40px;
          background: #fff;
          border: 1px solid #e8e5df;
        }
        .account-eyebrow {
          margin: 0 0 12px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
          color: #777;
        }
        h1 {
          margin: 0 0 12px;
          font-size: 32px;
          line-height: 1.2;
          font-weight: 500;
          color: #171717;
        }
        .account-intro {
          margin: 0 0 24px;
          color: #666;
          font-size: 14px;
          line-height: 1.6;
        }
        form {
          display: grid;
          gap: 18px;
        }
        label {
          display: grid;
          gap: 8px;
          color: #292929;
          font-size: 14px;
          font-weight: 500;
        }
        input {
          box-sizing: border-box;
          width: 100%;
          min-height: 48px;
          padding: 12px 14px;
          border: 1px solid #d8d5cf;
          border-radius: 0;
          background: #fff;
          color: #171717;
          font: inherit;
          outline-offset: 2px;
        }
        input:focus {
          border-color: #171717;
          outline: 1px solid #171717;
        }
        .password-wrap {
          display: flex;
          align-items: center;
          position: relative;
        }
        .password-wrap input {
          padding-right: 65px;
        }
        .show-password {
          position: absolute;
          right: 12px;
          border: 0;
          background: transparent;
          color: #555;
          cursor: pointer;
          font-size: 12px;
        }
        .account-button {
          width: 100%;
          min-height: 50px;
          margin-top: 4px;
          border: 1px solid #171717;
          background: #171717;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-weight: 600;
        }
        .account-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .account-links {
          margin-top: 22px;
          text-align: center;
          font-size: 14px;
          color: #666;
        }
        .account-links p {
          line-height: 1.8;
        }
        .account-links button {
          border: 0;
          padding: 0;
          background: transparent;
          color: #171717;
          text-decoration: underline;
          text-underline-offset: 3px;
          cursor: pointer;
          font: inherit;
        }
        .account-message,
        .account-error {
          margin: 0 0 18px;
          padding: 12px;
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }
        .account-message {
          background: #f0f5ed;
          color: #28552c;
        }
        .account-error {
          background: #fff0f0;
          color: #a11;
        }
        @media (max-width: 480px) {
          .account-page {
            padding: 32px 16px;
          }
          .account-card {
            padding: 28px 20px;
          }
          h1 {
            font-size: 28px;
          }
        }
      `}</style>
    </main>
  );
}