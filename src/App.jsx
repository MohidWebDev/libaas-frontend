import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import ProductListing from './pages/ProductListing';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/collections" element={<ProductListing />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
