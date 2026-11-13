import ResponsiveImage from "../../components/common/ResponsiveImage";
import images from "../../data/images.json";
const person = images["collage.webp"];
import "./introduction.css";

const Introduction = () => {
  return (
    <div
      className="flex max-lg:flex-col sm:justify-between items-center pt-10 lg:pt-31.5 lg:mb-27.5 max-xl:gap-2 p-2 max-xxl:px-4"
      id="introduction"
    >
      <div className="w-full flex flex-col justify-between max-lg:text-center">
        <div className="pt-13 me-31.5 w-full lg:w-auto transition-all duration-500">
          <h1 className="text-3xl xxs:text-4xl sm:max-xl:text-5xl xl:text-6xl font-semibold w-full">
            Handyman in Plymouth Meeting, PA
          </h1>
          <p className="text-xs xxs:text-lg lg:text-[18px] my-6">
            Drywall, painting, carpentry and home repairs for homeowners in <span className="bg-highlight">Plymouth Meeting, Blue Bell and Skippack, PA</span>. Send your repair list and town to request a free estimate by email.
          </p>
          <p className="mb-5 text-sm text-soft-dark">
            Planning wall patches or paint prep? Read our <a className="font-semibold text-primary-dark underline underline-offset-4" href="/blog/drywall-repair-plymouth-meeting-pa/">drywall repair guide</a> before sending your project details.
          </p>
          <p className="flex flex-wrap justify-center lg:justify-start gap-2">
            <a
              className="btn-primary btn btn-xs xxs:btn-lg text-white"
              href="#contact"
            >
              Start My Repair List
            </a>
            <a
                className="btn-secondary btn btn-xs xxs:btn-lg text-white"
                href="#services"
            >
              See Repair Services
            </a>
          </p>
        </div>
      </div>
      <div
        style={{ aspectRatio: `${person.width} / ${person.height}` }}
        className={`max-w-134 w-full h-auto max-lg:mx-auto relative`}
      >
        <ResponsiveImage
          className={`shadow-2xl shadow-gray-200 w-full h-full  absolute bottom-0 object-cover bg-white rounded-3xl`}
          src={person}
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 1024px) 100vw, 536px"
          alt="LambertWorks home repair, carpentry and painting projects"
        />
      </div>
    </div>
  );
};

export default Introduction;
