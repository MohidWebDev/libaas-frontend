import { useEffect, useState } from 'react';
import api from '../services/api';
import heroImage from '../assets/1.jpg';
import collectionImage1 from '../assets/2.jpg';
import collectionImage2 from '../assets/3.jpg';
import collectionImage3 from '../assets/4.jpg';
import arrivalImage1 from '../assets/5.jpg';
import arrivalImage2 from '../assets/6.jpg';
import arrivalImage3 from '../assets/7.jpg';
import arrivalImage4 from '../assets/8.jpg';
import atelierImage from '../assets/9.jpg';
import Header from '../components/Header';
import Hero from '../components/Hero';
import Collections from '../components/Collections';
import Arrivals from '../components/Arrivals';
import Atelier from '../components/Atelier';
import JoinBanner from '../components/JoinBanner';
import Footer from '../components/Footer';

const fallbackData = {
  heroImage,
  collections: [
    { theme: 'blush', background: 'bg-blush-pink', palette: 'Blush Pink & Sage Green', title: 'Gulzar Festive', description: 'Sheer organza layered with botanical resham and fine sage threadwork.', image: collectionImage1, alt: 'Gulzar Festive blush pink organza ensemble' },
    { theme: 'blue', background: 'bg-powder-blue', palette: 'Powder Blue & Sand Beige', title: 'Sahil Summer Pret', description: 'Airy cotton chikankari tailored with relaxed sand-toned separates.', image: collectionImage2, alt: 'Sahil Summer Pret powder blue kurta' },
    { theme: 'lavender', background: 'bg-soft-lavender', palette: 'Soft Lavender & Ivory', title: 'Noor Evening Silks', description: 'Luminous raw silk finished with ivory borders and quiet gold tilla.', image: collectionImage3, alt: 'Noor Evening Silks lavender raw silk suit' },
  ],
  arrivals: [
    { id: 'product-1', name: 'Meher Chikankari Set', material: 'Ivory cotton net · Sage threadwork', price: 'PKR 16,500', hoverBackground: 'hover:bg-sage-green', image: arrivalImage1, alt: 'Meher Chikankari Kurta Set' },
    { id: 'product-2', name: 'Neelum Peshwas', material: 'Powder blue sheer · Gold zari hem', price: 'PKR 24,800', hoverBackground: 'hover:bg-powder-blue', image: arrivalImage2, alt: 'Neelum Organza Peshwas' },
    { id: 'product-3', name: 'Zoya Raw Silk Ensemble', material: 'Blush silk · Scalloped dupatta', price: 'PKR 21,200', hoverBackground: 'hover:bg-blush-pink', image: arrivalImage3, alt: 'Zoya Raw Silk Ensemble' },
    { id: 'product-4', name: 'Ayla Silk Kaftan', material: 'Soft lavender · Ivory resham motif', price: 'PKR 19,400', hoverBackground: 'hover:bg-soft-lavender', image: arrivalImage4, alt: 'Ayla Silk Kaftan' },
  ],
  atelierImage,
};

function Home() {
  const [homeData, setHomeData] = useState(fallbackData);

  useEffect(() => {
    api.get('/home')
      .then(({ data }) => {
        const collections = data.collections?.length ? data.collections : fallbackData.collections;
        const arrivals = data.arrivals?.length ? data.arrivals : fallbackData.arrivals;

        setHomeData({
          ...fallbackData,
          ...data,
          heroImage,
          collections: collections.slice(0, 3).map((collection, index) => ({
            ...collection,
            image: [collectionImage1, collectionImage2, collectionImage3][index],
          })),
          arrivals: arrivals.slice(0, 4).map((arrival, index) => ({
            ...arrival,
            image: [arrivalImage1, arrivalImage2, arrivalImage3, arrivalImage4][index],
          })),
          atelierImage,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface antialiased">
      <Header />
      <main className="flex-1">
        <Hero heroImage={homeData.heroImage} />
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-4 px-6 py-4 lg:px-page-margin" aria-hidden="true">
          <span className="h-px flex-1 bg-light-outline-variant"></span>
          <svg className="h-5 w-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            <circle cx="12" cy="12" r="2.2" />
          </svg>
          <span className="h-px flex-1 bg-light-outline-variant"></span>
        </div>
        <Collections collections={homeData.collections} />
        <Arrivals arrivals={homeData.arrivals} />
        <Atelier image={homeData.atelierImage} />
        <JoinBanner />
      </main>
      <Footer />
    </div>
  );
}

export default Home;
