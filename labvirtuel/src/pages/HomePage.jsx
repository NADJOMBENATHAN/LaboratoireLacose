import HeroSlider from '../components/home/HeroSlider';
import About from '../components/sections/About';
import News from '../components/sections/News';
import Publications from '../components/sections/Publications';
import Contact from '../components/sections/Contact';

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <About />
      <News />
      <Publications />
      <Contact />
    </>
  );
}
