import { useEffect, useState } from 'react';
import api from '../services/api';
import Header from '../components/Header';
import Hero from '../components/Hero';
import Collections from '../components/Collections';
import Arrivals from '../components/Arrivals';
import Atelier from '../components/Atelier';
import Footer from '../components/Footer';

const fallbackData = {
  heroImage: 'https://lh3.googleusercontent.com/aida/ALJJyrCYlCrBB3L9278BB38jgF0Xnv6ZfnyvBRn8zt54J5QcUIs4COxvUkk4b9dek8wvR9kkD32LaDMqqJJgEQ5ZXZn0nwIxcAeindhv4EMCZPBla3sOI1jV4KMXWwCvzeWWF4XSqxNk6URU_dN_2CjmbK8QzOzM9GsffUFUBUi5VPzzq2Xrzs48Dx8Juqf8E3qUPseUUGYN9JlOS60S9cT59iMlgskT-obb_SZXftmqcJoDGO9B4Thk2BPGSnQBaXcuBg',
  collections: [
    { theme: 'blush', background: 'bg-blush-pink', palette: 'Blush Pink & Sage Green', title: 'Gulzar Festive', description: 'Sheer organza layered with botanical resham and fine sage threadwork.', image: 'https://lh3.googleusercontent.com/aida/ALJJyrBqMkIdwd22OLzdOR7c457wf40bVl35c3MMXT-wcSnNSnjsuy3dhH2peOgpPYgcCjkbUo_JFp20Y7keaml1SlPpL9yFkZHQ56LgYaGLZg1zrWAQs3L7k4NnBqxAToGvalNOwS5rUF6J0BS_OccgpfE_-q0U_2dOpHD342Yc4RUwovGae5pz2oDJBdQISzTHL1Ok55FhMgA-GsZbKrNuvKFI14wLcoH7hup2rA_7_2PnfBClXsN1ONguR8Hn94_0jQ', alt: 'Gulzar Festive blush pink organza ensemble' },
    { theme: 'blue', background: 'bg-powder-blue', palette: 'Powder Blue & Sand Beige', title: 'Sahil Summer Pret', description: 'Airy cotton chikankari tailored with relaxed sand-toned separates.', image: 'https://lh3.googleusercontent.com/aida/ALJJyrDb88rD56fq2jHZ5qXNMNvuSXCs5dgsu-jyVOjLD1nEQUPy7nyyr-ltJfGe1Sxs4kCISfahzmIjyHhS6sO46bvfMrdrR8IV5fsB-X-kUUJSzl67Uxx0dSmGGTVDc25J5TKlkovfYJYsnMv86yi3hflTTc_IPqU9WDiyROu5Mnz96KjMT89SFJpaxnugc3GOLGbOwoXav-fV8WfNn8MDR6Dj3mFqHsOZMtd0y-UZ1Pnx0VwS0ILyihFPB0vPYlPi', alt: 'Sahil Summer Pret powder blue kurta' },
    { theme: 'lavender', background: 'bg-soft-lavender', palette: 'Soft Lavender & Ivory', title: 'Noor Evening Silks', description: 'Luminous raw silk finished with ivory borders and quiet gold tilla.', image: 'https://lh3.googleusercontent.com/aida/ALJJyrD3zMFlDJEYCxoVoBIBYUUhPipV6XHCG6BGNAsSfAdbIdPHTt6gSxrUvDheiB62yAnpzxxlorDoQHvbqqHLXAD0MGO1X4MQYVGk22W9K27ukp9mym427mCOTY-s7hgYaJkQhGMbDYBHgd1rB4Bj0nu_XqnrgSCoXXi4s-eUUsQsm23OUuCAlNceLrcfkqkpR9bXkg_DSGRGYGfzSdiGhFTRu6oDZx1E_BPdYGmauBPDP4f0BpF7hGPCBaTvungD0Ek25Q', alt: 'Noor Evening Silks lavender raw silk suit' },
  ],
  arrivals: [
    { id: 'product-1', name: 'Meher Chikankari Set', material: 'Ivory cotton net · Sage threadwork', price: 'PKR 16,500', hoverBackground: 'hover:bg-sage-green', image: 'https://lh3.googleusercontent.com/aida/ALJJyrDgw-VvY_K_cU8sNqGwiuxaj5KSJYy5gsTSL7SC9JzDtHIKTs2UTQddt7UQlgLhK38AKMh33-MbCaoiycadYBUuakUUg9UG-64gOdwEDrKAuqHOoo6HmSxGd-oQ8s7e1mTLp1Wy1Zw7-SEhrZFr6I02U0lZMWCllhVnNfWGuhjel_OfXZSDhIaXxpEtXJL0QQrSAAYgBqTotDjRSLiR-d1BOJ2xGW8jlzu62EKd1-svleI1_F7rny3lvNkOgLs', alt: 'Meher Chikankari Kurta Set' },
    { id: 'product-2', name: 'Neelum Peshwas', material: 'Powder blue sheer · Gold zari hem', price: 'PKR 24,800', hoverBackground: 'hover:bg-powder-blue', image: 'https://lh3.googleusercontent.com/aida/ALJJyrDA4ZfJOgQK6yKRjX_qF0aSMXNme0kfJkZcvKucyfK1TfGn4dngi7gL9TbY4cXDUvhAdXggb0cxmQgWyMIJ6did13gn8Fue841OMH9h4y5pvHjSRfJd5KO1G-JnEe3yvDHCPUCwYEEBjalFgDZndyBAAbZAfT0p-oXuUjiZVMCedzt3qpBxXtGaWQoE7033ZQQE-j_w11Arq25GdduU6eT8WfsHCV55_yQWxUW1A0JFWR7t2uGGTgpmOk3zJtPV', alt: 'Neelum Organza Peshwas' },
    { id: 'product-3', name: 'Zoya Raw Silk Ensemble', material: 'Blush silk · Scalloped dupatta', price: 'PKR 21,200', hoverBackground: 'hover:bg-blush-pink', image: 'https://lh3.googleusercontent.com/aida/ALJJyrAtQILTboCnQLV04HnEprlvqx-9-xUGtEy8VEHyQCC9lRJiU2RNtoT-EzpfAjkXyoUWVkG78Ee0YxpoqXDtQmQ7NU_GAcWvcTQ7uJ2HDPWA3oUHU93H0XXDWicJJhaXglUTKf9BzUEfF7OhBFdtyMWwGTwnvaQEJxyncyblnBDpuxJ89P8ePTUS-2syeG5cKkHE6lAU_9icqN49ieiGnx7sXm1vyFOYgFb6w9TImtWNAJTpi0IH-ACBY3aK3G8HBw', alt: 'Zoya Raw Silk Ensemble' },
    { id: 'product-4', name: 'Ayla Silk Kaftan', material: 'Soft lavender · Ivory resham motif', price: 'PKR 19,400', hoverBackground: 'hover:bg-soft-lavender', image: 'https://lh3.googleusercontent.com/aida/ALJJyrAEy6Kf45JR7-z8I6ILx13sbBYj8pBOUXCC3HY4bpg6StfgF0ZHQmNAwOe2ip86vKtBrEttqHEEeqzE7sxuvJ_oRBVGAWKIJVIxpwwVIwCMjGvX6lbL8q5-wpU4ogcAQuoAWemli3CGaWO5lewYs0hlC9uoQ52KRKBaeQk0XkDg33WujfWpWOm2xA1v3DKevAyDNoNhj5C-jA32l2IynL7cW95PSU43Odw4HT1Aoz8_2YMP-ybykpLCu0uGUnKveHU0', alt: 'Ayla Silk Kaftan' },
  ],
  atelierImage: 'https://lh3.googleusercontent.com/aida/ALJJyrAtCfcuLGqtUef-vGCCyXyR3NRAO9_JWrkFp9Osdxt4taD4U6KcTCnNl14ZT1dSWKA-QtZRNPyauyEkl5uPP9hJuOOA9IFDu20jDOsdUIOXnP6LcZ86mrrUwsMe5YniyDhUguKV-OHmHvDyTrIXYsmk71LBMdvogt3sB57447gJygGQzWGSD5iCmIwp8aqHZWVNEBt1DetRx0tea8CNhxPPrYZ21HeR_VqigGjaD8wPcTwzm2WLDKM0r_KrzsnVKAKj',
};

function Home() {
  const [homeData, setHomeData] = useState(fallbackData);

  useEffect(() => {
    api.get('/home')
      .then(({ data }) => setHomeData(data))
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
      </main>
      <Footer />
    </div>
  );
}

export default Home;
