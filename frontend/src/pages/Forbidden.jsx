import { Link } from "react-router-dom";

export default function Forbidden() {
  return (
    <main className="page-heading">
      <p className="eyebrow">403 ERROR</p>
      <h1>Access denied</h1>
      <p>You do not have permission to access this page.</p>
      <Link to="/login">Back to login</Link>
    </main>
  );
}
