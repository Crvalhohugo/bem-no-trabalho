import { useState } from 'react';
import { getInitials, getVideoEmbed, timeAgo } from '../../utils/helpers';

function AuthorHeader({ post }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-10 h-10 rounded-full bg-verde flex items-center justify-center text-white font-semibold text-sm shrink-0">
        {getInitials(post.authorName)}
      </div>
      <div className="min-w-0">
        <p className="font-semibold text-gray-800 text-sm truncate">{post.authorName}</p>
        <p className="text-xs text-gray-400 truncate">
          {[post.authorCouncil, post.authorSpecialty].filter(Boolean).join(' · ')}
          {' · '}
          {timeAgo(post.createdAt)}
        </p>
      </div>
    </div>
  );
}

function TagList({ tags = [] }) {
  if (!tags.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-4">
      {tags.map((tag) => (
        <span
          key={tag}
          className="px-2.5 py-0.5 bg-menta-xlight text-verde text-xs font-medium rounded-lg"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

function ArticleCard({ post }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = post.body?.length > 300;

  return (
    <div className="bg-white rounded-2xl border border-menta-light p-6 hover:shadow-sm transition-shadow">
      <AuthorHeader post={post} />

      <h2 className="text-base font-bold text-verde mb-2 leading-snug">{post.title}</h2>

      <p
        className={[
          'text-gray-600 text-sm leading-relaxed whitespace-pre-line',
          !expanded && isLong ? 'line-clamp-4' : '',
        ].join(' ')}
      >
        {post.body}
      </p>

      {isLong && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="text-verde text-sm font-semibold mt-2 hover:underline"
        >
          {expanded ? 'Ver menos' : 'Ler mais'}
        </button>
      )}

      <TagList tags={post.tags} />
    </div>
  );
}

function VideoCard({ post }) {
  const embedUrl = getVideoEmbed(post.videoUrl);

  return (
    <div className="bg-white rounded-2xl border border-menta-light p-6 hover:shadow-sm transition-shadow">
      <AuthorHeader post={post} />

      <h2 className="text-base font-bold text-verde mb-3 leading-snug">{post.title}</h2>

      {embedUrl ? (
        <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 mb-3">
          <iframe
            src={embedUrl}
            title={post.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <a
          href={post.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 p-3 bg-menta-xlight rounded-xl text-verde text-sm font-medium mb-3 hover:bg-menta-light transition-colors"
        >
          <span>▶</span> Assistir ao vídeo
        </a>
      )}

      {post.body && (
        <p className="text-gray-600 text-sm leading-relaxed">{post.body}</p>
      )}

      <TagList tags={post.tags} />
    </div>
  );
}

export default function PostCard({ post }) {
  if (post.type === 'video') return <VideoCard post={post} />;
  return <ArticleCard post={post} />;
}
