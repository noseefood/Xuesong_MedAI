import { TOPICS, type Topic } from '@/lib/topics';

export default function TopicMark({ topic }: { topic: Topic }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`size-1.5 rounded-full ${TOPICS[topic].dot}`} aria-hidden />
      {TOPICS[topic].label}
    </span>
  );
}
