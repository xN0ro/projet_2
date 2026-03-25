import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { isAdmin } from "../../utils/roleUtils";

export default function Sidebar() {
  const user = useSelector((state) => state.auth.user);

  const links = [
    { to: "/", label: "Dashboard" },
    { to: "/users", label: "Users" },
    { to: "/departments", label: "Departments" },
    { to: "/subjects", label: "Subjects" },
    { to: "/laboratories", label: "Laboratories" },
    { to: "/equipment", label: "Equipment" }
  ];

  if (isAdmin(user)) {
    links.push({ to: "/roles", label: "Roles" });
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-badge">LM</div>
        <div>
          <h2>Lab Manager</h2>
          <p>React + Redux</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            end={link.to === "/"}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
