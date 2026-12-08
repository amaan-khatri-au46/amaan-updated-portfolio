export function MobileHeroTitle({ name, designation }: { name: string; designation: string }) {
  return (
    <div className="m-title-stage">
      <canvas className="m-hero-particle-flow" aria-hidden="true" />
      <canvas className="m-hero-particles" aria-hidden="true" />
      <p className="m-kicker" data-scene="">{designation}</p>
      <h1 data-home-title data-scene="title"><span>{name}</span></h1>
    </div>
  );
}
