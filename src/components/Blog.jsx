import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ButtonLink } from './ui/button';
import DitherLoader from './dithercn/loader';
import NotFound from './dithercn/not-found';
import ScrollRevealImage from './dithercn/scroll-reveal-image';

const ReactMarkdown = lazy(() => import('react-markdown'));

const BLOG_CONTENT_URL = 'https://raw.githubusercontent.com/dchicasduena/logbook/main/posts';
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const FRONTMATTER_PATTERN = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/;

const parsePosts = (payload) => {
  if (!payload || !Array.isArray(payload.posts)) {
    throw new Error('The writing index must contain a posts array.');
  }

  const slugs = new Set();
  return payload.posts.map((post) => {
    if (
      !post
      || typeof post.slug !== 'string'
      || !SLUG_PATTERN.test(post.slug)
      || typeof post.title !== 'string'
      || !post.title.trim()
      || typeof post.date !== 'string'
      || !DATE_PATTERN.test(post.date)
      || new Date(`${post.date}T00:00:00Z`).toISOString().slice(0, 10) !== post.date
      || slugs.has(post.slug)
    ) {
      throw new Error('The writing index contains an invalid or duplicate post.');
    }

    slugs.add(post.slug);
    return { ...post, title: post.title.trim() };
  }).sort((first, second) => second.date.localeCompare(first.date));
};

const formatDate = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-CA', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
}).toLowerCase();

const formatCompactDate = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-CA', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
}).toLowerCase();

const MarkdownLink = ({ node: _node, children, ...props }) => (
  <a {...props}>
    {children}
    <sup className="blog-link-indicator" aria-hidden="true">↗</sup>
  </a>
);

const MarkdownImage = ({ node: _node, alt, src, scrollRoot }) => (
  <ScrollRevealImage src={src} alt={alt} scrollRoot={scrollRoot} end="dither" />
);

const Blog = ({ slug }) => {
  const postScrollRef = useRef(null);
  const [posts, setPosts] = useState(null);
  const [postsError, setPostsError] = useState('');
  const [postsRetry, setPostsRetry] = useState(0);
  const [content, setContent] = useState('');
  const [contentError, setContentError] = useState('');
  const [isContentLoading, setIsContentLoading] = useState(false);
  const [contentRetry, setContentRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setPosts(null);
    setPostsError('');

    const loadPosts = async () => {
      try {
        const response = await fetch(`${BLOG_CONTENT_URL}/index.json`, {
          cache: 'no-cache',
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Writing index request failed (${response.status}).`);
        }

        setPosts(parsePosts(await response.json()));
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Unable to load the writing index:', error);
          setPostsError('Unable to load writing right now. Please try again.');
        }
      }
    };

    loadPosts();
    return () => controller.abort();
  }, [postsRetry]);

  const selectedPost = useMemo(
    () => posts?.find((post) => post.slug === slug),
    [posts, slug],
  );

  useEffect(() => {
    if (!slug || posts === null || postsError || !selectedPost) {
      setContent('');
      setContentError('');
      setIsContentLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setContent('');
    setContentError('');
    setIsContentLoading(true);

    const loadPost = async () => {
      try {
        const response = await fetch(`${BLOG_CONTENT_URL}/${encodeURIComponent(selectedPost.slug)}.md`, {
          cache: 'no-cache',
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Post request failed (${response.status}).`);
        }

        setContent((await response.text()).replace(FRONTMATTER_PATTERN, ''));
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(`Unable to load post "${selectedPost.slug}":`, error);
          setContentError('Unable to load this post right now. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsContentLoading(false);
        }
      }
    };

    loadPost();
    return () => controller.abort();
  }, [contentRetry, posts, postsError, selectedPost, slug]);

  const retryLoading = () => {
    if (postsError) {
      setPostsRetry((retry) => retry + 1);
      return;
    }

    setContentRetry((retry) => retry + 1);
  };

  if (slug && posts !== null && !postsError && !selectedPost) {
    return <NotFound />;
  }

  return (
    <section className="text-section blog-page">
      {slug ? (
        <div className="blog-article">
          <header className="blog-article-header">
            <nav className="section-links back-nav" aria-label="Blog article navigation">
              <ButtonLink
                className="legacy-link blog-back-link"
                size="sm"
                to="/blog"
                viewTransition={false}
                aria-label="go back to blog"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  height="24px"
                  width="24px"
                  fill="currentColor"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M7.83,13l5.6,5.6L12,20L4,12l8-8l1.43,1.4L7.83,11H20v2H7.83Z" />
                </svg>
              </ButtonLink>
            </nav>
            {selectedPost && (
              <>
              <h1 className="blog-article-title">{selectedPost.title}</h1>
              <time className="blog-post-date" dateTime={selectedPost.date}>
                {formatDate(selectedPost.date)}
              </time>
              </>
            )}
          </header>
          <div
            ref={postScrollRef}
            className="blog-scroll-region"
            role="region"
            aria-label={selectedPost ? `${selectedPost.title} content` : 'Blog post content'}
            tabIndex={0}
            key={slug}
          >
            {posts === null && !postsError && (
              <DitherLoader
                className="blog-post-loader"
                label="Loading post"
                size="md"
                color="var(--purple)"
                bloom="high"
              />
            )}
            {postsError && (
              <p role="alert">{postsError}</p>
            )}
            {postsError && (
              <button className="blog-retry" type="button" onClick={retryLoading}>
                try again
              </button>
            )}
            {!postsError && isContentLoading && (
              <DitherLoader
                className="blog-post-loader"
                label="Loading post"
                size="md"
                color="var(--purple)"
                bloom="high"
              />
            )}
            {!postsError && contentError && selectedPost && (
              <p role="alert">{contentError}</p>
            )}
            {!postsError && contentError && (
              <button className="blog-retry" type="button" onClick={retryLoading}>
                try again
              </button>
            )}
            {!isContentLoading && !contentError && content && (
              <article className="blog-markdown">
                <Suspense fallback={(
                  <DitherLoader
                    className="blog-render-loader"
                    label="Rendering post"
                    size="md"
                    color="var(--purple)"
                    bloom="high"
                  />
                )}>
                  <ReactMarkdown components={{
                    a: MarkdownLink,
                    img: (props) => <MarkdownImage {...props} scrollRoot={postScrollRef} />,
                  }}>{content}</ReactMarkdown>
                </Suspense>
              </article>
            )}
          </div>
        </div>
      ) : (
        <div className="blog-list-layout">
          <h1 className="section-title about-title blog-title" id="blog-heading">
            <span>log</span>{' '}
            <span className="blog-title-line">book.</span>
          </h1>
          <div
            className="blog-scroll-region"
            role="region"
            aria-labelledby="blog-heading"
            tabIndex={0}
          >
            {posts === null && !postsError && (
              <DitherLoader
                className="blog-list-loader"
                label="Loading posts"
                size="md"
                color="var(--purple)"
                bloom="high"
              />
            )}
            {postsError && (
              <>
              <p role="alert">{postsError}</p>
              <button className="blog-retry" type="button" onClick={retryLoading}>
                try again
              </button>
              </>
            )}
            {posts?.length === 0 && (
              <p>No posts yet.</p>
            )}
            {posts?.length > 0 && (
              <ol className="blog-post-list">
                {posts.map((post) => (
                  <li className="blog-post" key={post.slug}>
                    <ButtonLink
                      className="legacy-link blog-post-link"
                      to={`/blog/${post.slug}`}
                      viewTransition={false}
                    >
                      <span>{post.title}</span>
                      <time
                        className="blog-post-date"
                        dateTime={post.date}
                        aria-label={formatDate(post.date)}
                      >
                        <span className="blog-post-date-full">{formatDate(post.date)}</span>
                        <span className="blog-post-date-compact">{formatCompactDate(post.date)}</span>
                      </time>
                    </ButtonLink>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default Blog;
