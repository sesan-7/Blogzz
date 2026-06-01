import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] text-[#09090b] selection:bg-zinc-900/10">
      <Navbar />
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-8 py-8 flex flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
