import { Link } from "react-router-dom";

export default function NotFoundPage({ defaultPath = "/" }) {
  return (
    <div className="page-stack">
      <section className="hero-card">
        <h2>Page introuvable</h2>
        <p>La route demandee n'existe pas.</p>
        <Link className="btn" to={defaultPath}>
          Retour
        </Link>
      </section>
    </div>
  );
}
