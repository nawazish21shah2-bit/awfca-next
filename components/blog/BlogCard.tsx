import Image from "next/image";
import Link from "next/link";
import type { BlogCardModel } from "@/lib/cms/view-models";
import { Button } from "@/components/ui/Button";

type Props = {
  post: BlogCardModel;
};

export function BlogCard({ post }: Props) {
  return (
    <article className="blog-card">
      <Link
        href={`/blog/${post.slug}`}
        className="blog-card__media image-shine"
      >
        <Image
          src={post.image}
          alt={post.title}
          width={640}
          height={420}
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="blog-card__image"
        />
      </Link>
      <div className="blog-card__body">
        <time className="blog-card__date" dateTime={post.date}>
          {post.date}
        </time>
        <h2 className="blog-card__title">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h2>
        <p className="blog-card__excerpt">{post.excerpt}</p>
        <Button href={`/blog/${post.slug}`} variant="primary" showIcon={false}>
          Read More
        </Button>
      </div>
    </article>
  );
}
