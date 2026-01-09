import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Layout/Navbar';
import { LeafletDemo } from './components/MapDemos/LeafletDemo';
import { MapboxDemo } from './components/MapDemos/MapboxDemo';
import { OpenLayersDemo } from './components/MapDemos/OpenLayersDemo';
import { GoogleMapsDemo } from './components/MapDemos/GoogleMapsDemo';

function App() {
  return (
    <BrowserRouter>
      <div className="h-screen flex flex-col">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/leaflet" replace />} />
          <Route path="/leaflet" element={<LeafletDemo />} />
          <Route path="/mapbox" element={<MapboxDemo />} />
          <Route path="/openlayers" element={<OpenLayersDemo />} />
          <Route path="/googlemaps" element={<GoogleMapsDemo />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
