import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream p-5">
      <div className="card text-center">
        <h1 className="text-2xl font-bold text-green-800 mb-4">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mb-6">ഈ പേജ് നിർമ്മാണത്തിലാണ് (Under Construction)</p>
        <Link to="/" className="btn-primary inline-block px-6 py-2">Member Login-ലേക്ക് പോകുക</Link>
      </div>
    </div>
  );
}
