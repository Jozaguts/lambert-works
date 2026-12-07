import { Link } from "react-router-dom";
import NativeCarousel from "../common/NativeCarousel";
import MonoBlog from "./MonoBlog";
import { orderedBlogPosts } from "../../data/blogPosts";

const Blog = () => {
  return (
    <div className="content py-25 px-2 relative" id="blog">
      <div className="max-w-135 text-center mx-auto pb-17.5">
        <p className="section-title pb-6">Home Repair Notes</p>
        <p className="text-xs xs:text-[16px] md:text-lg text-gray-600">
          Local repair notes for Plymouth Meeting, Blue Bell, and Skippack homeowners comparing painting, wood staining, drywall, basements, patios, carpentry, and practical handyman work.
        </p>
      </div>
      <NativeCarousel label="Home repair notes" multiple>
        {orderedBlogPosts.map((data) => (
          <li key={data.slug}>
            <MonoBlog data={data} />
          </li>
        ))}
      </NativeCarousel>
      <div className="mt-10 text-center">
        <Link className="btn btn-secondary" to="/blog/">
          See all repair guides
        </Link>
      </div>
    </div>
  );
};

export default Blog;
