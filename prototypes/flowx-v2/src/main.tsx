import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import './index.css';
import { StateProvider } from './state';
import Layout from './components/Layout';
import Home from './pages/Home';
import Product from './pages/Product';
import ReleaseDetail from './pages/ReleaseDetail';
import Measures from './pages/Measures';
import Review from './pages/Review';
import Plan from './pages/Plan';
import About from './pages/About';


ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <StateProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="products/:id" element={<Product />} />
            <Route path="releases/:id" element={<ReleaseDetail />} />
            <Route path="releases/:id/measures" element={<Measures />} />
            <Route path="review" element={<Review />} />
            <Route path="plan" element={<Plan />} />
            <Route path="about" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </StateProvider>
  </React.StrictMode>,
);
