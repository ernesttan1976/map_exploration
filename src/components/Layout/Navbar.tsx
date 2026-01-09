import { Link, useLocation } from 'react-router-dom';

const libraries = [
  { path: '/leaflet', name: 'Leaflet' },
  { path: '/mapbox', name: 'Mapbox/Maplibre' },
  { path: '/openlayers', name: 'OpenLayers' },
  { path: '/googlemaps', name: 'Google Maps' },
];

export function Navbar() {
  const location = useLocation();

  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex items-center justify-between">
        <Link to="/" className="text-xl font-bold">
          Map Frontend Playground
        </Link>
        <div className="flex gap-4">
          {libraries.map((lib) => (
            <Link
              key={lib.path}
              to={lib.path}
              className={`px-3 py-2 rounded ${
                location.pathname === lib.path
                  ? 'bg-gray-700'
                  : 'hover:bg-gray-700'
              }`}
            >
              {lib.name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
