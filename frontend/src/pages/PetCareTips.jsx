import PetCareTipsSection from '../components/PetCareTipsSection';

const PetCareTips = () => {
  return (
    <main>
      <section className="hero-image-style">
        <img
          src={`${import.meta.env.BASE_URL}images/boarding.jpg`}
          alt="Kitten and dog resting together"
          className="hero-bg-img"
        />
        <div className="hero-overlay">
          <div className="hero-content-wrapper">
            <p className="hero-top-text"></p>
            <h1 className="hero-main-title">PawBuddy of<br />Phnom Penh</h1>
            <p className="hero-description">
              We provide quality pet care and personalized treatment plans for your pet. From
              bathing and grooming to vaccinations and checkups, we keep them happy and healthy.
            </p>
          </div>
        </div>
      </section>

      <PetCareTipsSection />
    </main>
  );
};

export default PetCareTips;
