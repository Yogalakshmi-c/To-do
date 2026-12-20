import { Link } from "react-router-dom";
import { EmptyState } from "../components/Feedback";
import { btnPrimary } from "../components/ui";

export function NotFoundPage() {
  return (
    <EmptyState
      title="Page not found"
      message="The page you are looking for does not exist."
      action={
        <Link to="/" className={btnPrimary}>
          Go to dashboard
        </Link>
      }
    />
  );
}
