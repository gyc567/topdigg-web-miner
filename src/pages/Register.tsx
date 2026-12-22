/**
 * 注册页
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { authClient } from "@/lib/auth-client";

export default function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // 开启强制邮箱验证时注册不会返回会话 token：改为提示查收验证邮件
  const [sentTo, setSentTo] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password || !name) { setError(t("auth.fillAll")); return; }
    setLoading(true);
    try {
      const res = await authClient.signUp.email({ name, email, password, callbackURL: "/account" });
      if (res.error) {
        setError(res.error.message ?? t("auth.authFailed"));
      } else if (!res.data?.token) {
        setSentTo(email);
      } else {
        navigate("/account");
      }
    } catch {
      setError(t("auth.authFailed"));
    } finally {
      setLoading(false);
    }
  }

  if (sentTo) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16">
        <h1 className="text-2xl font-bold mb-2">{t("auth.checkInbox")}</h1>
        <div data-testid="register-sent" className="mb-6 p-3 bg-primary/10 border border-primary/30 rounded-lg text-sm">{t("auth.verifyEmailSent", { email: sentTo })}</div>
        <Link to="/login" className="text-primary hover:underline text-sm">{t("auth.login")}</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold mb-2">{t("auth.register")}</h1>
      <p className="text-muted-foreground mb-8">{t("auth.createAccount")}</p>
      {error && <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="register-name" className="block text-sm mb-1">{t("auth.name")}</label>
          <input id="register-name" name="name" autoComplete="nickname" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-background" />
        </div>
        <div>
          <label htmlFor="register-email" className="block text-sm mb-1">{t("auth.email")}</label>
          <input id="register-email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-background" />
        </div>
        <div>
          <label htmlFor="register-password" className="block text-sm mb-1">{t("auth.password")}</label>
          <input id="register-password" name="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-background" />
        </div>
        <button type="submit" disabled={loading} className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium disabled:opacity-50">
          {loading ? t("auth.loggingIn") : t("auth.registerBtn")}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        {t("auth.haveAccount")} <Link to="/login" className="text-[hsl(28_55%_28%)] hover:underline">{t("auth.login")}</Link>
      </p>
    </div>
  );
}
