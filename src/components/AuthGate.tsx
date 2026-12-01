"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, Lock, Sparkles, User, UserPlus, Zap, Loader2 } from "lucide-react";
import { BucketUser, DEFAULT_USERS } from "@/data/bucketData";
import { isSupabaseConfigured } from "@/lib/supabase";
import { loginUserInDb, registerUserInDb } from "@/services/bucketService";

interface AuthGateProps {
  onAuthenticated: (user: BucketUser) => void;
  localUsers: BucketUser[];
  onRegisterLocalUser: (user: BucketUser) => void;
}

export function AuthGate({
  onAuthenticated,
  localUsers,
  onRegisterLocalUser,
}: AuthGateProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("✨");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleQuickFillAndLogin = async (presetUser: string, presetPass: string) => {
    setMode("login");
    setUsername(presetUser);
    setPassword(presetPass);
    setError(null);
    await performLogin(presetUser, presetPass);
  };

  const performLogin = async (u: string, p: string) => {
    setLoading(true);
    setError(null);
    try {
      if (isSupabaseConfigured) {
        const user = await loginUserInDb(u, p);
        onAuthenticated(user);
      } else {
        const found = localUsers.find(
          (acc) => acc.username.toLowerCase() === u.trim().toLowerCase()
        );
        if (!found) {
          throw new Error("Usuario no encontrado. Crea una cuenta o usa Alex / Geraldine.");
        }
        if (found.password !== p) {
          throw new Error("Contraseña incorrecta.");
        }
        onAuthenticated({
          username: found.username,
          displayName: found.displayName,
          avatarEmoji: found.avatarEmoji,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      await performLogin(username, password);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (isSupabaseConfigured) {
        const newUser = await registerUserInDb(username, displayName, password, avatarEmoji);
        onAuthenticated(newUser);
      } else {
        const clean = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
        if (!clean) throw new Error("Ingresa un usuario válido.");
        if (localUsers.some((acc) => acc.username === clean)) {
          throw new Error(`El usuario "${clean}" ya existe.`);
        }
        const created: BucketUser = {
          username: clean,
          displayName: displayName.trim() || clean,
          password,
          avatarEmoji: avatarEmoji || "✨",
        };
        onRegisterLocalUser(created);
        onAuthenticated({
          username: created.username,
          displayName: created.displayName,
          avatarEmoji: created.avatarEmoji,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-zinc-100 flex flex-col items-center justify-center p-4 font-sans selection:bg-[#D2FF00] selection:text-black">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors font-mono"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </Link>

          <span className="text-[11px] font-mono text-[#D2FF00] bg-[#D2FF00]/10 border border-[#D2FF00]/30 px-2.5 py-0.5 rounded-full">
            BYD // ACCESO
          </span>
        </div>

        <div className="rounded-3xl bg-[#13151f] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-1">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D2FF00] text-black font-black text-xl mb-3 shadow-[0_0_25px_rgba(210,255,0,0.3)]">
              †
            </div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
              Tu Bucket List Personal
            </h1>
            <p className="text-xs text-zinc-400">
              Inicia sesión para ver tus metas y vincular listas con tu pareja.
            </p>
          </div>

          {/* Accesos Rápidos con Credenciales Predeterminadas */}
          <div className="space-y-2">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 text-center">
              Cuentas predeterminadas (1 clic para entrar)
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickFillAndLogin("alex", "alex")}
                className="flex flex-col items-start p-3 rounded-2xl bg-[#191c29] hover:bg-[#1f2333] border border-[#D2FF00]/30 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#D2FF00]">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Alex</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400 mt-1">
                  user: alex · pass: alex
                </span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickFillAndLogin("geraldine", "geraldine")}
                className="flex flex-col items-start p-3 rounded-2xl bg-[#191c29] hover:bg-[#1f2333] border border-[#FF5A5F]/40 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#FF5A5F]">
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  <span>Geraldine</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400 mt-1">
                  user: geraldine · pass: geraldine
                </span>
              </button>
            </div>
          </div>

          {/* Tabs Login / Crear Cuenta */}
          <div className="grid grid-cols-2 gap-1 bg-[#0b0c12] p-1 rounded-xl border border-white/5 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`py-2 rounded-lg font-bold transition-all cursor-pointer ${
                mode === "login" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
                setUsername("");
                setPassword("");
              }}
              className={`py-2 rounded-lg font-bold transition-all cursor-pointer ${
                mode === "register" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Crear Cuenta
            </button>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                Usuario
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ej: alex o geraldine"
                  className="w-full bg-[#090a0f] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#D2FF00]"
                  required
                />
              </div>
            </div>

            {mode === "register" && (
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                    Nombre visible
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Cómo te verán"
                    className="w-full bg-[#090a0f] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#D2FF00]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                    Emoji
                  </label>
                  <input
                    type="text"
                    value={avatarEmoji}
                    onChange={(e) => setAvatarEmoji(e.target.value)}
                    className="w-full bg-[#090a0f] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-center text-white focus:outline-none focus:border-[#D2FF00]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#090a0f] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#D2FF00]"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-500/15 border border-red-500/30 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#D2FF00] py-3 text-xs font-black uppercase tracking-wider text-black hover:bg-[#bbf246] transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verificando...</span>
                </>
              ) : mode === "login" ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Entrar a mi Lista</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Crear Cuenta y Bucket</span>
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] font-mono text-zinc-500">
          Cada cuenta tiene su propio bucket personal y puede vincular listas compartidas.
        </p>
      </div>
    </div>
  );
}
