import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../../DataBase/firebase.js";
import { useAuth } from "../../Context/contexts";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { EyeIcon, EyeOffIcon } from "../Icons/Icons";
import { Spinner } from "../UI/UI";

const MODES = {
  signin: { title: "Sign in", submit: "Sign in" },
  signup: { title: "Create account", submit: "Create account" },
  reset: { title: "Reset password", submit: "Send reset link" },
};

const ERRORS = {
  "auth/invalid-credential": "Invalid email or password.",
  "auth/user-not-found": "Invalid email or password.",
  "auth/wrong-password": "Invalid email or password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/email-already-in-use": "This email is already registered. Sign in instead.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
  "auth/network-request-failed": "Network error. Check your connection.",
};

function redirectTarget(from) {
  const path =
    typeof from === "string" ? from : from ? `${from.pathname}${from.search ?? ""}` : "/";
  return path.startsWith("/signin") ? "/" : path;
}

const inputClass =
  "peer block h-14 w-full appearance-none rounded-xl border border-white/10 bg-white/5 px-4 pt-5 pb-1.5 text-base text-white transition-colors focus:border-red-600 focus:bg-white/10 focus:outline-none";
const labelClass =
  "pointer-events-none absolute top-4 left-4 origin-left -translate-y-2.5 scale-75 text-neutral-400 transition-transform duration-200 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2.5 peer-focus:scale-75 peer-focus:text-red-500";

export default function SignIn() {
  const { user, initializing } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const target = redirectTarget(location.state?.from);

  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  useDocumentTitle(MODES[mode].title);

  if (!initializing && user) return <Navigate to={target} replace />;

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setIsLoading(true);
    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email.trim());
        setNotice("If an account exists for this email, a reset link is on its way.");
        return;
      }
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence,
      );
      if (mode === "signin") {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      }
      navigate(target, { replace: true });
    } catch (err) {
      console.error(err.code);
      if (mode === "reset" && err.code === "auth/user-not-found") {
        setNotice("If an account exists for this email, a reset link is on its way.");
      } else {
        setError(ERRORS[err.code] ?? "Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#050505] px-4 pt-24 pb-12">
      <div aria-hidden="true" className="animate-slow-spin absolute size-[min(37.5rem,120vw)] rounded-full bg-red-600/15 blur-[120px]" />
      <div aria-hidden="true" className="animate-slow-spin-reverse absolute size-[min(42rem,130vw)] rounded-full bg-red-900/15 blur-[100px]" />

      <div className="fade-up relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-neutral-950/80 p-6 shadow-2xl shadow-black/70 backdrop-blur-xl sm:p-10">
        <h1 className="text-3xl font-bold tracking-tight text-white">{MODES[mode].title}</h1>
        <p className="mt-2 text-sm text-neutral-400">
          {mode === "reset"
            ? "Enter your email and we will send you a link to set a new password."
            : "Save movies to your wishlist and track what you have watched."}
        </p>

        {(error || notice) && (
          <div
            role={error ? "alert" : "status"}
            className={`mt-6 rounded-lg border p-3 text-sm font-medium ${
              error
                ? "border-red-500/40 bg-red-500/10 text-red-300"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {error || notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div className="relative">
            <input
              type="email"
              id="email"
              autoComplete="email"
              inputMode="email"
              className={inputClass}
              placeholder=" "
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="email" className={labelClass}>
              Email address
            </label>
          </div>

          {mode !== "reset" && (
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                minLength={6}
                className={`${inputClass} pr-12`}
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-neutral-400 hover:text-white"
              >
                {showPassword ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
              </button>
            </div>
          )}

          {mode === "signup" && (
            <p className="-mt-2 text-xs text-neutral-500">At least 6 characters.</p>
          )}

          {mode !== "reset" && (
            <div className="flex items-center justify-between gap-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-400 select-none hover:text-neutral-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="size-4 cursor-pointer accent-red-600"
                />
                Remember me
              </label>
              {mode === "signin" && (
                <button
                  type="button"
                  onClick={() => switchMode("reset")}
                  className="text-sm text-neutral-400 hover:text-white"
                >
                  Forgot password?
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 font-bold text-white transition hover:bg-red-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? <Spinner className="size-5" /> : MODES[mode].submit}
          </button>
        </form>

        <p className="mt-8 text-sm text-neutral-400">
          {mode === "signin" ? "New to WishList.TV? " : mode === "signup" ? "Already have an account? " : "Remembered it? "}
          <button
            type="button"
            className="font-semibold text-white transition-colors hover:text-red-500"
            onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
          >
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}
