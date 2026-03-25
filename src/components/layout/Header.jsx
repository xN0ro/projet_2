import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../features/auth/authSlice";
import { getRoleNames } from "../../utils/roleUtils";

export default function Header() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const roles = getRoleNames(user);

  return (
    <header className="app-header">
      <div>
        <h1>Gestion du laboratoire</h1>
        <p className="muted">
          Connecte comme {user?.prenom} {user?.nom}
          {roles.length ? ` | roles: ${roles.join(", ")}` : ""}
        </p>
      </div>

      <button className="btn btn-outline" onClick={() => dispatch(logout())}>
        Deconnexion
      </button>
    </header>
  );
}
