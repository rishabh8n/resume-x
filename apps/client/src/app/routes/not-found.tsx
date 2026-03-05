import { Link } from 'react-router';

export default function NotFoundRoute() {
  return (
    <div className="h-screen">
      <div className="flex flex-col items-center justify-center h-full">
        <h1 className="text-8xl font-bold mb-2 text-center text-primary">404</h1>
        <h2 className="text-2xl mb-4 text-center">Page Not Found</h2>
        <p className="text-lg text-muted-foreground/60 text-center mb-2">
          The page you are looking for does not exist.
        </p>
        <Link to="/" className="text-muted-foreground hover:underline">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
