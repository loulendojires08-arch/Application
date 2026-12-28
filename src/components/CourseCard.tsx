import { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Course } from '../types/educonnect';

interface CourseCardProps {
  course: Course;
  onSelect: (course: Course) => void;
  enrolled?: boolean;
  progressPercent?: number;
}

export function CourseCard({
  course,
  onSelect,
  enrolled = false,
  progressPercent = 0,
}: CourseCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(course.imageUrl) && !imageFailed;

  return (
    <article
      onClick={() => onSelect(course)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(course);
        }
      }}
      role="button"
      tabIndex={0}
      className="group h-full flex flex-col bg-white border border-[#E2E8F0] rounded-xl overflow-hidden transition-colors hover:border-[#94A3B8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
    >
      {/* Visuel 4:3 ou carte éditoriale typographique de secours */}
      <div className="relative aspect-[4/3] w-full bg-[#F1F5F9] overflow-hidden">
        {showImage ? (
          <img
            src={course.imageUrl}
            alt={course.title}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col justify-between p-6 bg-gradient-to-br from-[#F1F5F9] via-[#E2E8F0]/60 to-[#F8FAFC]">
            <div className="flex items-center justify-between text-[#475569]">
              <BookOpen className="w-6 h-6 text-[#0369A1]" strokeWidth={1.6} />
              <span className="font-mono text-xs tabular-nums text-[#64748B]">
                {course.durationHours} h
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-[#0369A1] mb-1">
                {course.categoryName}
              </p>
              <p className="font-display text-lg font-semibold text-[#0F172A] leading-snug line-clamp-2">
                {course.title}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5 sm:p-6">
        {/* Métadonnées propres sans pilules */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] mb-2.5">
          <span className="font-medium text-[#0369A1]">{course.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span>{course.level}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{course.durationHours} h</span>
        </div>

        <h3 className="font-display text-lg font-bold text-[#0F172A] leading-snug mb-2 group-hover:text-[#0369A1] transition-colors">
          {course.title}
        </h3>

        <p className="text-sm text-[#475569] leading-relaxed line-clamp-2 mb-5">
          {course.summary}
        </p>

        <div className="mt-auto pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3 text-sm">
          <span className="text-xs text-[#64748B] truncate">
            {enrolled
              ? `Inscrit · ${progressPercent} %`
              : `${course.instructorName} · ${course.lessonCount} leçons`}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] group-hover:text-[#0369A1] whitespace-nowrap shrink-0">
            Voir
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
