import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthError, login } from "../features/auth/authSlice";
import AlertBanner from "../components/common/AlertBanner";

export default function LoginPage() {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.auth);
  const [values, setValues] = useState({ email: "", mot_de_passe: "" });
  const [localErrors, setLocalErrors] = useState({});

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!values.email.trim()) {
      nextErrors.email = "Email obligatoire.";
    }
    if (!values.mot_de_passe.trim()) {
      nextErrors.mot_de_passe = "Mot de passe obligatoire.";
    }

    setLocalErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    dispatch(login(values));
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Connexion</h1>
        <p className="muted">
          Frontend React pour le projet de programmation web avancee.
        </p>

        <AlertBanner
          type="error"
          message={error}
          onClose={() => dispatch(clearAuthError())}
        />

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Email</span>
            <input type="email" name="email" value={values.email} onChange={handleChange} />
            {localErrors.email ? <small className="field-error">{localErrors.email}</small> : null}
          </label>

          <label className="form-field">
            <span>Mot de passe</span>
            <input
              type="password"
              name="mot_de_passe"
              value={values.mot_de_passe}
              onChange={handleChange}
            />
            {localErrors.mot_de_passe ? (
              <small className="field-error">{localErrors.mot_de_passe}</small>
            ) : null}
          </label>

          <button className="btn auth-btn" type="submit" disabled={status === "loading"}>
            {status === "loading" ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
