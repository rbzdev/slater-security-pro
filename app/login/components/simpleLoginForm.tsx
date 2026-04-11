"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClientSession } from "@/lib/actions/user";
import { useUser } from "@/components/UserProvider";
import axios from "axios";
import { toast } from "sonner";

export default function SimpleLoginForm() {
  const [email, setEmail] = useState("admincentral@ss.com");
  const [password, setPassword] = useState("je suis centraliser 01");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { setUser } = useUser();
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/accounts/users/login/`, {
        email,
        password,
      });

      if (response.status === 200) {
        await createClientSession({
          userId: response.data.user.id,
          token: response.data.access,
          role: response.data.user.role_name,
        });

        setUser(response.data.user);
        toast.success("Connexion réussie !");

        if (response.data.user.role === "PILOTE_DRONE") {
          router.push("/pilote");
        } else {
          router.push("/dashboard");
        }
      }
    } catch (error) {
      console.log(error);
      toast.error("Échec connexion. Veuillez vérifier vos identifiants.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-form-container">
      <img
        src="/assets/logo/logo.png"
        alt="Login Logo"
        className="login-logo"
      />

      <div className="login-header-text">
        <h2 className="login-title">Connexion pilote</h2>
        <p className="login-subtitle">
          Entrez vos identifiants fournis par votre administrateur
        </p>
      </div>

      <form onSubmit={handleSubmit} className="login-form">
        <div className="input-group">
          <input
            type="email"
            placeholder="Votre adresse email"
            required
            className="pure-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-group input-with-icon">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Mot de passe"
            required
            className="pure-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span
            className="input-icon"
            onClick={() => setShowPassword(!showPassword)}
            style={{ cursor: "pointer" }}
          >
            {showPassword ? "🙈" : "👁️"}
          </span>
        </div>

        <button type="submit" className="pure-button" disabled={loading}>
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
    </div>
  );
}
