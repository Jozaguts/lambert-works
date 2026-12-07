import { useEffect } from "react";
import { Link } from "react-router-dom";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import MonoBlog from "../components/blog/MonoBlog";
import { orderedBlogPosts } from "../data/blogPosts";
import { blogIndexPage, updatePageSeo } from "../utils/seo";

const BlogIndex = () => {
  useEffect(() => {
    updatePageSeo(blogIndexPage);
    window.scrollTo(0, 0);
  }, []);

  return (
    <main id="main-content" className="bg-soft-white">
      <div className="content px-4 py-14 md:py-20">
        <div className="mx-auto max-w-xlg">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[14px] font-semibold text-charcoal hover:text-primary"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            Back to LambertWorks
          </Link>

          <header className="mx-auto mt-8 max-w-180 text-center">
            <h1 className="text-3xl font-semibold leading-tight text-ink sm:text-4xl md:text-5xl">
              Home Repair Guides
            </h1>
            <p className="mx-auto mt-5 max-w-150 text-[16px] leading-7 text-soft-dark md:text-lg">
              Practical notes for Plymouth Meeting, Blue Bell, and Skippack homeowners. Pick the guide closest to your repair before you send your list.
            </p>
          </header>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {orderedBlogPosts.map((post) => (
              <li key={post.slug}>
                <MonoBlog data={post} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
};

export default BlogIndex;
