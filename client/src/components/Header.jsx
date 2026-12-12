import { Link, NavLink } from "react-router-dom";

export default function Header() {
  const cls = ({ isActive }) => (isActive ? "active" : undefined);
  return (
    <header className="topbar">
      <Link className="brand" to="/"><span className="brand-mark">c</span><span>CYNBIT<span className="brand-dot">.</span></span></Link>
      <nav aria-label="Main">
        <a href="https://www.cynbit.in/" target="_blank" rel="noreferrer">Home</a>
        <NavLink className={cls} to="/careers">Career Assistant</NavLink>
        <NavLink className={cls} to="/estimate">Project Estimator</NavLink>
        <a href="https://www.cynbit.in/contact" target="_blank" rel="noreferrer">Contact</a>
      </nav>
    </header>
  );
}
