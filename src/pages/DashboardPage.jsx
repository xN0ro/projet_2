import { useMemo } from "react";
import { useSelector } from "react-redux";
import { getRoleNames } from "../utils/roleUtils";

export default function DashboardPage() {
  const user = useSelector((state) => state.auth.user);
  const roles = useMemo(() => getRoleNames(user), [user]);

  const cards = [
    { label: "Users", value: "CRUD + relations" },
    { label: "Departments", value: "CRUD + nested data" },
    { label: "Subjects", value: "CRUD + assignation" },
    { label: "Laboratories", value: "CRUD + equipment" },
    { label: "Equipment", value: "CRUD + images" },
    { label: "Roles", value: "Creation / lecture / suppression" }
  ];

  return (
    <div className="page-stack">
      <section className="hero-card">
        <h2>
          Bienvenue {user?.prenom} {user?.nom}
        </h2>
        
        <p className="muted">
          Roles detectes: {roles.length ? roles.join(", ") : "aucun role"}
        </p>
      </section>

      <section className="stat-grid">
        {cards.map((card) => (
          <article key={card.label} className="stat-card">
            <h3>{card.label}</h3>
            <p>{card.value}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
