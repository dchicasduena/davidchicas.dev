import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ButtonLink } from './ui/button';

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

const Blog = ({ slug }) => {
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
    if (!slug || posts === null || postsError) {
      setContent('');
      setContentError('');
      setIsContentLoading(false);
      return undefined;
    }

    if (!selectedPost) {
      setContent('');
      setContentError('That post could not be found.');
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

  return (
    <section className="text-section blog-page">
      {slug ? (
        <div className="blog-article">
          <nav className="section-links back-nav" aria-label="Blog article navigation">
            <ButtonLink
              className="legacy-link"
              size="sm"
              to="/blog"
              viewTransition={false}
            >
              go back
            </ButtonLink>
          </nav>
          {selectedPost && (
            <header className="blog-article-header">
              <h1 className="blog-article-title">{selectedPost.title}</h1>
              <time className="blog-post-date" dateTime={selectedPost.date}>
                {formatDate(selectedPost.date)}
              </time>
            </header>
          )}
          <div
            className="blog-scroll-region"
            role="region"
            aria-label={selectedPost ? `${selectedPost.title} content` : 'Blog post content'}
            tabIndex={0}
            key={slug}
          >
            {posts === null && !postsError && (
              <p role="status">Loading posts...</p>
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
              <p role="status">Loading post...</p>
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
                <Suspense fallback={<p role="status">Rendering post...</p>}>
                  <ReactMarkdown>{content}</ReactMarkdown>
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
              <p role="status">Loading posts...</p>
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
                      <time className="blog-post-date" dateTime={post.date}>
                        {formatDate(post.date)}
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
